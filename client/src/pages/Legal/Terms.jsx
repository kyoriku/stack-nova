import { Link } from 'react-router-dom';
import { LegalPage, ContactLink } from './LegalPage';

const Terms = () => (
  <LegalPage
    title="Terms of Use"
    description="The rules for using StackNova, what you agree to when you post, and the limits of the service."
    path="/terms"
  >
    <p>
      By using StackNova you agree to these terms. If you don't agree, please don't use the site.
    </p>

    <h2>The service</h2>
    <p>
      StackNova is free to use. It may change, stop working or shut down
      at any time without notice, and content may be lost. Keep your own copy of anything you care
      about.
    </p>

    <h2>Your account</h2>
    <ul>
      <li>You must be at least 13 years old to create an account.</li>
      <li>You are responsible for what happens under your account, so keep your password safe.</li>
    </ul>

    <h2>Your content</h2>
    <ul>
      <li>You keep ownership of what you post.</li>
      <li>
        By posting, you give StackNova a free, non-exclusive, worldwide permission to store, display
        and share your content on the site. This lasts until you delete the content.
      </li>
      <li>
        Everything you post is public. Don't post passwords, API keys, private information about
        other people, or anything you don't have the right to share.
      </li>
    </ul>

    <h2>Rules</h2>
    <p>Don't use StackNova to:</p>
    <ul>
      <li>post anything illegal, hateful, harassing, sexually explicit or threatening</li>
      <li>post spam, advertising, malware or phishing links</li>
      <li>post content that infringes someone else's copyright or other rights</li>
      <li>impersonate someone else</li>
      <li>
        try to break, overload or get around the protections of the site, including scraping at a
        rate that affects other users
      </li>
    </ul>
    <p>
      Content or accounts that break these rules may be removed at any time, without notice.
    </p>

    <h2>Answers are not advice</h2>
    <p>
      Posts, answers and code on StackNova are written by users. They may be wrong, outdated or
      insecure, and StackNova does not check or endorse them. Nothing here is professional advice.
      Review and test anything before you rely on it, and use it at your own risk.
    </p>

    <h2>No warranty</h2>
    <p>
      To the extent the law allows, StackNova is provided "as is" and "as available", without
      warranties of any kind, and is not liable for any loss or damage that comes from using the
      site or relying on its content, including lost data.
    </p>

    <h2>Changes</h2>
    <p>
      These terms may be updated. The new version will be posted here with a new date, and
      continuing to use the site means you accept it. How your data is handled is covered in the{' '}
      <Link to="/privacy" className="link">Privacy Policy</Link>.
    </p>

    <h2>Contact</h2>
    <p>Questions about these terms: <ContactLink />.</p>
  </LegalPage>
);

export default Terms;
