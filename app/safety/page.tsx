import type { Metadata } from "next";
import { StaticPage } from "@/components/static-page";

export const metadata: Metadata = { title: "Safety tips", description: "How to buy and sell safely on theclutter." };

export default function SafetyPage() {
  return (
    <StaticPage eyebrow="Safety" title="Buy and sell safely" intro="Most deals go smoothly. These habits keep it that way.">
      <h2>When buying</h2>
      <ul>
        <li>Meet in a busy public place in daylight: a bank, a mall or a campus gate. Bring a friend if you can.</li>
        <li>Inspect the item properly before you pay. Switch phones and electronics on and test them.</li>
        <li>Never pay a deposit or send money before you have seen the item.</li>
        <li>Be wary of prices far below what the item is worth, and of sellers who rush you.</li>
      </ul>
      <h2>When selling</h2>
      <ul>
        <li>Don&apos;t accept payment screenshots as proof. Wait until the money is in your account.</li>
        <li>Never share one-time codes (OTPs), PINs or passwords with anyone, including people claiming to be from theclutter.</li>
        <li>Meet in public, and don&apos;t invite strangers to your home if you can avoid it.</li>
      </ul>
      <h2>If something goes wrong</h2>
      <p>Use &ldquo;Report this listing&rdquo; on the listing page. Our team reviews every report, and listings with several reports are hidden straight away while we check. If you are in danger or have been defrauded, contact the police.</p>
      <p>theclutter connects buyers and sellers but is not part of the sale. We never hold payments, and we will never ask you for your password or a verification code.</p>
    </StaticPage>
  );
}
