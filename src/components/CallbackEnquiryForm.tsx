import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { EMET_PHONE_DISPLAY, EMET_PHONE_HREF } from "@/components/EnquiryCta";
import { getLandingAttribution, trackLead, type LandingAttribution } from "@/lib/analytics";
import { createEnquiryId, ENQUIRY_SPAM_TRAP_MESSAGE, isPreviewSubmission, submitEnquiry } from "@/lib/enquiry-submission";
import { ENQUIRY_RESPONSE_MESSAGE, enquiryPurposeLabel, TRANSACTION_JOURNEYS, type TransactionPurpose } from "@/lib/transactions";

const selectClass = "mt-1 flex min-h-11 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export const CALLBACK_TIMING_OPTIONS = [
  { value: "Urgent", label: "Urgent" },
  { value: "2-4 weeks", label: "2-4 weeks" },
  { value: "Exploring", label: "Exploring" },
] as const;

export const CALLBACK_GUIDE_SLUGS = [
  "commercial-property-development-finance",
  "commercial-property-loans-brisbane-queensland-market-guide",
  "private-lending-mortgage",
  "low-doc-business-finance",
  "commercial-mortgage-rates-australia-complete-guide",
] as const;

export function isCallbackGuideSlug(slug: string | undefined): slug is typeof CALLBACK_GUIDE_SLUGS[number] {
  return Boolean(slug && (CALLBACK_GUIDE_SLUGS as readonly string[]).includes(slug));
}

const emptyFields = { phone: "", email: "" };

export default function CallbackEnquiryForm({
  className = "",
  initialPurpose,
}: {
  className?: string;
  initialPurpose?: TransactionPurpose;
}) {
  const [ready, setReady] = useState(false);
  const [purpose, setPurpose] = useState("");
  const [timing, setTiming] = useState("");
  const [fields, setFields] = useState(emptyFields);
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState<{ kind: "success" | "error" | "preview"; text: string } | null>(null);
  const [attribution, setAttribution] = useState<LandingAttribution>({
    landing_path: "",
    landing_category: "",
    ai_source: "not_detected",
    ai_landing_path: "/unknown",
    ai_detection_method: "not_detected",
    ai_attribution_scope: "not_detected",
    traffic_channel: "direct",
    utm_source: "",
    utm_medium: "",
    utm_campaign: "",
  });
  const busy = useRef(false);

  useEffect(() => {
    if (initialPurpose && initialPurpose !== "not_provided") setPurpose(initialPurpose);
    setAttribution(getLandingAttribution());
    const runtime = window as Window & { __EMET_PRERENDER__?: boolean };
    if (!runtime.__EMET_PRERENDER__) setReady(true);
  }, [initialPurpose]);

  const update = (key: keyof typeof fields, value: string) => setFields((previous) => ({ ...previous, [key]: value }));

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!ready) return;
    if (busy.current) return;
    const phone = fields.phone.trim();
    const email = fields.email.trim();
    if (!phone && !email) {
      setNotice({ kind: "error", text: "Enter a phone number or an email so we can call or write back." });
      return;
    }
    busy.current = true;
    setSubmitting(true);
    setNotice(null);
    try {
      const formData = new FormData(event.currentTarget);
      const enquiryId = createEnquiryId();
      formData.set("enquiryId", enquiryId);
      formData.set("enquiryPath", window.location.pathname);
      const result = await submitEnquiry(formData, isPreviewSubmission());
      if (result === "ignored") {
        setNotice({ kind: "error", text: ENQUIRY_SPAM_TRAP_MESSAGE });
        return;
      }
      if (result === "preview") {
        setNotice({ kind: "preview", text: "Preview only: no enquiry was sent or counted." });
        return;
      }
      trackLead("contact", purpose, enquiryId);
      setNotice({ kind: "success", text: "Your enquiry has been submitted. " + ENQUIRY_RESPONSE_MESSAGE });
      setFields(emptyFields);
      setPurpose(initialPurpose && initialPurpose !== "not_provided" ? initialPurpose : "");
      setTiming("");
    } catch {
      setNotice({ kind: "error", text: "Your enquiry could not be submitted. Please try again or call " + EMET_PHONE_DISPLAY + "." });
    } finally {
      busy.current = false;
      setSubmitting(false);
    }
  };

  return (
    <section className={"callback-enquiry max-w-4xl mx-auto mb-12 rounded-lg border border-border bg-card p-6 text-left " + className} aria-labelledby="callback-enquiry-heading">
      <h2 id="callback-enquiry-heading" className="text-xl font-semibold text-foreground mb-2">Request a callback</h2>
      <p className="text-sm text-muted-foreground leading-relaxed mb-5">
        Emet Capital is a commercial finance broker, not a lender. Tell us what you want to finance, when you need it, and a phone number or email. We will review the scenario and come back to you. This is not an approval. If this form cannot be sent, call {EMET_PHONE_DISPLAY}.
      </p>
      <form
        name="contact"
        method="POST"
        action="/"
        data-netlify="true"
        data-netlify-honeypot="bot-field"
        data-callback-enquiry="true"
        data-enquiry-ready={ready ? "true" : "false"}
        aria-busy={!ready}
        onSubmit={handleSubmit}
        className="callback-enquiry-form space-y-4"
      >
        <input type="hidden" name="form-name" value="contact" />
        <input type="hidden" name="loanType" value={enquiryPurposeLabel(purpose)} />
        <input type="hidden" name="landingPath" value={attribution.landing_path} />
        <input type="hidden" name="landingCategory" value={attribution.landing_category} />
        <input type="hidden" name="aiSource" value={attribution.ai_source} />
        <input type="hidden" name="aiLandingPath" value={attribution.ai_landing_path} />
        <input type="hidden" name="aiDetectionMethod" value={attribution.ai_detection_method} />
        <input type="hidden" name="aiAttributionScope" value={attribution.ai_attribution_scope} />
        <input type="hidden" name="enquiryId" value="" />
        <input type="hidden" name="enquiryPath" value="" />
        <input type="hidden" name="trafficChannel" value={attribution.traffic_channel} />
        <input type="hidden" name="utm_source" value={attribution.utm_source} />
        <input type="hidden" name="utm_medium" value={attribution.utm_medium} />
        <input type="hidden" name="utm_campaign" value={attribution.utm_campaign} />
        <p hidden>
          <label htmlFor="callback-bot-field">Do not fill this out</label>
          <input id="callback-bot-field" name="bot-field" tabIndex={-1} autoComplete="off" />
        </p>
        <fieldset disabled={!ready} className="space-y-4">
          <legend className="sr-only">Callback details</legend>
          <div>
            <Label htmlFor="callback-purpose">What do you want to finance? *</Label>
            <select id="callback-purpose" name="transactionPurpose" required value={purpose} onChange={(event) => setPurpose(event.target.value)} className={selectClass}>
              <option value="">Select a business purpose</option>
              {TRANSACTION_JOURNEYS.map((journey) => <option key={journey.value} value={journey.value}>{journey.label}</option>)}
              <option value="private_lending">Private lending</option>
              <option value="other">Other business finance / unsure</option>
            </select>
          </div>
          <div>
            <Label htmlFor="callback-timing">When do you need funding? *</Label>
            <select id="callback-timing" name="timing" required value={timing} onChange={(event) => setTiming(event.target.value)} className={selectClass}>
              <option value="">Select timing</option>
              {CALLBACK_TIMING_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
            </select>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="callback-phone">Phone</Label>
              <Input id="callback-phone" name="phone" type="tel" autoComplete="tel" value={fields.phone} onChange={(event) => update("phone", event.target.value)} className="mt-1" />
            </div>
            <div>
              <Label htmlFor="callback-email">Email</Label>
              <Input id="callback-email" name="email" type="email" autoComplete="email" value={fields.email} onChange={(event) => update("email", event.target.value)} className="mt-1" />
            </div>
          </div>
          <p className="text-sm text-muted-foreground">Provide a phone number or an email. We will review your scenario and explain any next steps. See our <a href="/privacy-policy" className="underline">privacy policy</a>.</p>
          <Button type="submit" disabled={submitting} className="w-full min-h-11">{submitting ? "Submitting..." : "Request a callback"}</Button>
        </fieldset>
        {notice && (
          <p role={notice.kind === "error" ? "alert" : "status"} className={notice.kind === "error" ? "text-destructive" : "text-foreground"}>
            {notice.text === ENQUIRY_SPAM_TRAP_MESSAGE ? (
              <>
                Your enquiry could not be submitted. Please call{" "}
                <a href={EMET_PHONE_HREF}>{EMET_PHONE_DISPLAY}</a> directly.
              </>
            ) : (
              notice.text
            )}
          </p>
        )}
      </form>
    </section>
  );
}
