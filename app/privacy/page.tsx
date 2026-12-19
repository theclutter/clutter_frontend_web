import type { Metadata } from "next";
import { StaticPage } from "@/components/static-page";

export const metadata: Metadata = { title: "Privacy policy" };

export default function PrivacyPage() {
  return (
    <StaticPage eyebrow="Legal" title="Privacy policy" intro="Draft for the Abakaliki pilot, written with the Nigeria Data Protection Act 2023 in mind. To be reviewed before public launch.">
      <h2>What we collect</h2>
      <ul>
        <li>Account details: your name, email, password (stored only as a secure hash) and, if you add them, your photo, bio and area.</li>
        <li>Your phone number, once you verify it.</li>
        <li>Your listings and their photos, the items you save, and reports you send.</li>
        <li>Basic usage: when a buyer contacts a seller, listing views, and security logs such as sign-in times and IP addresses.</li>
      </ul>
      <h2>How we use it</h2>
      <ul>
        <li>To run the marketplace: show listings, remind sellers to confirm them, and let buyers reach sellers.</li>
        <li>To keep people safe: verify phone numbers, review reports and prevent fraud.</li>
        <li>To send the notifications you choose in Settings.</li>
      </ul>
      <h2>Signing in with Google or Apple</h2>
      <p>If you choose Continue with Google or Continue with Apple, we receive only your basic profile from that account: your name, your email address (with Apple, this can be a private relay address if you choose to hide your email), whether that email is verified, a unique account ID, and, from Google, your profile photo. We use them only to create your theclutter account, sign you in, and show your name and photo on your profile. We never receive your Google or Apple password, and we do not access your contacts, files, email or any other data in those accounts.</p>
      <p>You can stop using Google or Apple sign-in at any time by removing theclutter from your Google Account (myaccount.google.com/permissions) or from your Apple ID settings. Deleting your theclutter account also removes the link to your Google or Apple account.</p>
      <h2>Who can see what</h2>
      <p>Your name, photo, area, bio and listings are public. Your phone number is only shown to a signed-in buyer with a verified number who chooses to contact you about a listing, or to a seller you send an enquiry to, and every such contact is recorded. We never sell your data.</p>
      <h2>Your choices</h2>
      <p>You can edit your profile, change notification settings, and delete your account at any time from Settings. Deleting your account takes down your listings and erases your personal details, except records we must keep for safety or by law.</p>
      <h2>Service providers</h2>
      <p>We use trusted providers to host the service, store photos, send SMS codes and emails, and deliver push notifications. They process data only on our instructions.</p>
    </StaticPage>
  );
}
