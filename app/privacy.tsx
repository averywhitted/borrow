import { Screen } from '../components/Screen';
import { T } from '../components/T';
import { Card, Section } from '../components/ui';

const LAST_UPDATED = 'March 2026';

const SECTIONS: [title: string, text: string][] = [
  ['What we collect', `When you use Borrow we collect the information you provide directly — your name, location, and the books you list. We also collect usage data to improve the app (screen views, tap events) and device information needed to deliver push notifications.

We do not collect precise GPS location — only the neighborhood or city you provide manually.`],
  ['How we use it', `Your information is used solely to power the Borrow experience: matching you with nearby books, enabling messaging between lenders and borrowers, and delivering notifications about your transactions.

We do not sell your personal information to third parties. We do not use your data for targeted advertising.`],
  ['Who we share with', `Other Borrow users can see your display name, profile photo, neighborhood, bio, and the books you've listed as available. Your email address and full address are never visible to other users.

We use trusted third-party services to operate the app (cloud hosting, analytics). These providers are contractually prohibited from using your data for any other purpose.`],
  ['Your rights', `You can update or delete your profile information at any time from Edit Profile. You can request a full export or deletion of your account data by contacting us at privacy@borrow.app.

If you are in the EU or California, you have additional rights under GDPR and CCPA respectively. These include the right to access, correct, port, or erase your personal data.`],
  ['Data retention', `We retain your data for as long as your account is active. After account deletion, we remove personal data within 30 days, except where we are required to retain it for legal or safety purposes (e.g. reports of abuse).`],
  ['Contact us', `Questions about this policy or your data?\n\nprivacy@borrow.app\n\nBorrow Inc.\nNew York, NY`],
];

export default function Privacy() {
  return (
    <Screen title="Privacy policy" nav="back">
      <Card tone="you"><T v="bold">This is a draft. A lawyer will review it before Borrow opens to neighbors.</T></Card>
      <T>Borrow is built on trust between neighbors. This policy explains what we collect, why, and how you stay in control.</T>
      {SECTIONS.map(([title, text]) => <Section key={title} title={title} gap={6}><T>{text}</T></Section>)}
      <T v="detail" sub>Last updated {LAST_UPDATED}</T>
    </Screen>
  );
}
