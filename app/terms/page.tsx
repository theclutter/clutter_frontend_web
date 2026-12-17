import type { Metadata } from "next";
import { StaticPage } from "@/components/static-page";

export const metadata: Metadata = { title: "Terms of use" };

export default function TermsPage() {
  return (
    <StaticPage eyebrow="Legal" title="Terms of use" intro="Draft for the Abakaliki pilot. To be reviewed by a lawyer before public launch.">
      <h2>1. What theclutter is</h2>
      <p>theclutter is a listings service that helps people in Abakaliki buy and sell used items. Buyers and sellers deal directly with each other. We are not a party to any sale, we do not hold payments, and we do not inspect items.</p>
      <h2>2. Your account</h2>
      <p>You must be at least 18, give accurate details and verify a phone number you own before selling or contacting sellers. You are responsible for activity on your account. Keep your password private.</p>
      <h2>3. Listings</h2>
      <ul>
        <li>List only items you own and are able to sell, with honest photos, descriptions and prices.</li>
        <li>Confirm that each listing is still available at least every 7 days. Unconfirmed listings expire automatically.</li>
        <li>Mark items as sold or delete them once they are no longer available.</li>
        <li>Prohibited: stolen goods, weapons, drugs, counterfeit items, animals, adult content, and anything illegal in Nigeria.</li>
      </ul>
      <h2>4. Moderation</h2>
      <p>We may hide or remove listings, and suspend or ban accounts, that break these terms or that we reasonably believe are fraudulent or unsafe. Listings that receive several reports may be hidden automatically while we review them.</p>
      <h2>5. Liability</h2>
      <p>theclutter is provided as is. To the extent the law allows, we are not responsible for the quality, safety or legality of items, or for the conduct of users. Please follow our safety tips.</p>
      <h2>6. Changes</h2>
      <p>We may update these terms. We will tell you about significant changes in the app or by email.</p>
    </StaticPage>
  );
}
