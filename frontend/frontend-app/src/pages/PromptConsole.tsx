import { type FormEvent, useMemo, useRef, useState } from "react";
import AppLayout from "../components/AppLayout";
import api from "../api";

type Forecast = {
  short_term?: string;
  medium_term?: string;
  long_term?: string;
};

type Evidence = {
  title?: string;
  summary?: string;
  url?: string;
};

type ParsedResponse = {
  verdict?: string;
  win_rate?: number;
  forecast?: Forecast;
  justification?: {
    summary?: string;
    metrics?: string[];
    why_superior?: string;
  };
  evidence?: Evidence[];
  alternative_strategy?: string;
  risks?: string[];
  rawText?: string;
};

type PromptResponse = {
  response: string | Record<string, unknown>;
};

const parseAgentResponse = (payload: string | Record<string, unknown>): ParsedResponse => {
  const raw = typeof payload === "string" ? payload : JSON.stringify(payload);

  const cleaned = raw
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```\s*$/i, "")
    .trim();

  try {
    const data = JSON.parse(cleaned);
    return data as ParsedResponse;
  } catch (error) {
    return { rawText: raw };
  }
};

const PromptConsolePage = () => {
  const [prompt, setPrompt] = useState(
    "Evaluate NVDA for the next quarter. Include drivers, risks, and alternative strategy."
  );
  const [parsed, setParsed] = useState<ParsedResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const formRef = useRef<HTMLFormElement | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post<PromptResponse>("/prompt", { prompt });
      setParsed(parseAgentResponse(data.response));
    } catch (err) {
      setParsed(null);
    } finally {
      setLoading(false);
    }
  };

  const hasStructuredOutput = useMemo(() => parsed && !parsed.rawText, [parsed]);

  return (
    <AppLayout>
      <div className="space-y-6 sm:space-y-8">
        <section className="flex flex-col gap-6 lg:flex-row lg:items-stretch">
          <div className="flex h-full flex-col rounded-3xl bg-white px-5 py-6 shadow-sm ring-1 ring-slate-200 sm:px-8 sm:py-8 lg:flex-[2]">
            <form ref={formRef} onSubmit={handleSubmit} className="flex h-full flex-col">
              <div className="flex-1 space-y-2">
                <label className="text-sm font-medium text-slate-600" htmlFor="prompt">
                  Prompt
                </label>
                <textarea
                  id="prompt"
                  value={prompt}
                  onChange={(event) => setPrompt(event.target.value)}
                  rows={10}
                  required
                  className="h-[220px] w-full resize-none rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-slate-400 focus:bg-white focus:ring-2 focus:ring-slate-200 sm:h-[320px]"
                  placeholder="e.g. Evaluate AAPL for a 6 month overweight. Consider valuation, earnings sensitivity, regulatory risk, and propose hedges."
                />
              </div>

              <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600 sm:text-sm">
                <p className="font-semibold text-slate-700">Prompt checklist</p>
                <div className="mt-2 flex flex-wrap items-center gap-3 text-slate-600">
                  <span className="flex items-center gap-1">• <span>Ticker(s) & horizon</span></span>
                  <span className="flex items-center gap-1">• <span>Expected action</span></span>
                  <span className="flex items-center gap-1">• <span>Focus areas (valuation, macro, positioning)</span></span>
                  <span className="flex items-center gap-1">• <span>Optional: hedges, bull/bear cases</span></span>
                </div>
              </div>
            </form>
          </div>
        </section>

        <section className="rounded-3xl bg-white px-5 py-6 shadow-sm ring-1 ring-slate-200 sm:px-8 sm:py-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Agent response</p>
              <p className="text-xs text-slate-400">
                Structured JSON: verdict, win_rate, forecast narrative, justification, evidence, alternative_strategy, risks.
              </p>
            </div>
            <button
              type="button"
              onClick={() => formRef.current?.requestSubmit?.()}
              disabled={loading}
              className="rounded-full bg-slate-900 px-5 py-2 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-60"
            >
              {loading ? "Generating…" : "Send to agent"}
            </button>
          </div>

          {loading && (
            <div className="mt-6 flex items-center gap-3 text-sm text-slate-500">
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-slate-600 border-t-slate-300" />
              Generating insight…
            </div>
          )}

          {!loading && parsed && hasStructuredOutput && (
            <div className="mt-6 space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl bg-slate-900 px-5 py-4 text-white">
                  <p className="text-xs uppercase tracking-wide text-slate-300">Verdict</p>
                  <p className="mt-2 text-lg font-semibold">{parsed.verdict ?? "—"}</p>
                </div>
                <div className="rounded-2xl border border-slate-200 px-5 py-4">
                  <p className="text-xs uppercase tracking-wide text-slate-500">Win rate</p>
                  <p className="mt-2 text-lg font-semibold text-slate-900">{parsed.win_rate != null ? `${parsed.win_rate}%` : "—"}</p>
                </div>
              </div>

              {parsed.forecast && (
                <div className="rounded-2xl border border-slate-200 px-5 py-4">
                  <p className="text-xs uppercase tracking-wide text-slate-500">Forecast
                    narrative</p>
                  <ul className="mt-3 space-y-2 text-sm text-slate-600">
                    {parsed.forecast.short_term && (
                      <li><span className="font-medium text-slate-700">Short term:</span> {parsed.forecast.short_term}</li>
                    )}
                    {parsed.forecast.medium_term && (
                      <li><span className="font-medium text-slate-700">Medium term:</span> {parsed.forecast.medium_term}</li>
                    )}
                    {parsed.forecast.long_term && (
                      <li><span className="font-medium text-slate-700">Long term:</span> {parsed.forecast.long_term}</li>
                    )}
                  </ul>
                </div>
              )}

              {parsed.justification && (
                <div className="rounded-2xl border border-slate-200 px-5 py-4">
                  <p className="text-xs uppercase tracking-wide text-slate-500">Justification & metrics</p>
                  <p className="mt-3 text-sm text-slate-600">{parsed.justification.summary}</p>
                  {parsed.justification.metrics && parsed.justification.metrics.length > 0 && (
                    <ul className="mt-3 space-y-1 text-xs text-slate-500">
                      {parsed.justification.metrics.map((metric) => (
                        <li key={metric}>• {metric}</li>
                      ))}
                    </ul>
                  )}
                  {parsed.justification.why_superior && (
                    <p className="mt-3 text-xs text-slate-500">Why superior: {parsed.justification.why_superior}</p>
                  )}
                </div>
              )}

              {parsed.evidence && parsed.evidence.length > 0 && (
                <div className="rounded-2xl border border-slate-200 px-5 py-4">
                  <p className="text-xs uppercase tracking-wide text-slate-500">Evidence sources</p>
                  <ul className="mt-3 space-y-3 text-sm text-slate-600">
                    {parsed.evidence.map((item, idx) => (
                      <li key={`${item.url ?? idx}`} className="rounded-xl border border-slate-200 px-4 py-3">
                        <p className="font-semibold text-slate-800">{item.title ?? "Source"}</p>
                        {item.summary && <p className="mt-1 text-slate-600">{item.summary}</p>}
                        {item.url && (
                          <a
                            href={item.url}
                            target="_blank"
                            rel="noreferrer"
                            className="mt-2 inline-flex text-xs font-medium text-slate-700 hover:text-slate-900"
                          >
                            {item.url}
                          </a>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {parsed.alternative_strategy && (
                <div className="rounded-2xl border border-slate-200 px-5 py-4">
                  <p className="text-xs uppercase tracking-wide text-slate-500">Alternative strategy</p>
                  <p className="mt-2 text-sm text-slate-600">{parsed.alternative_strategy}</p>
                </div>
              )}
              
              {parsed.risks && parsed.risks.length > 0 && (
                <div className="rounded-2xl border border-slate-200 px-5 py-4">
                  <p className="text-xs uppercase tracking-wide text-slate-500">Risks</p>
                  <ul className="mt-2 space-y-1 text-sm text-slate-600">
                    {parsed.risks.map((risk) => (
                      <li key={risk}>• {risk}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {!loading && parsed && parsed.rawText && (
            <div className="mt-6 space-y-3 rounded-2xl border border-slate-200 bg-slate-50 px-5 py-4 text-sm text-slate-700">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Raw response</p>
              <pre className="whitespace-pre-wrap break-words text-xs leading-6">{parsed.rawText}</pre>
            </div>
          )}

          {!loading && !parsed && (
            <p className="mt-6 text-sm text-slate-500">
              Run a prompt to see the agent’s structured assessment. Evidence links and metrics will be surfaced automatically for review.
            </p>
          )}
        </section>
      </div>
    </AppLayout>
  );
};

export default PromptConsolePage;
