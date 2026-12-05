import CmsPage from '../../components/common/CmsPage';

export default function PrivacyPolicy() {
  return (
    <CmsPage
      slug="privacy-policy"
      title="Privacy Policy"
      fallback="We respect your privacy. We only collect the details you send us through the contact form, and we use them only to reply to you. We never sell your personal data."
    />
  );
}
