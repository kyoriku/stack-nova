import { Link } from 'react-router-dom';
import { LegalPage, ContactLink } from './LegalPage';

const Privacy = () => (
  <LegalPage
    title="Privacy Policy"
    description="What data StackNova collects, how it is used, and how to have it deleted."
    path="/privacy"
  >
    <p>
      StackNova is a non-commercial Q&amp;A site for developers. This page explains what data the site collects and what happens to it.
    </p>

    <h2>What is collected</h2>
    <ul>
      <li>
        <strong>Account details.</strong> Your username and email address. If you sign up with
        email, your password, which is stored only as a one-way hash and never in plain text.
      </li>
      <li>
        <strong>Google sign-in.</strong> If you sign in with Google, the site receives your Google
        account ID, name, email address and profile picture link. Nothing else from your Google
        account is accessed.
      </li>
      <li>
        <strong>What you post.</strong> Your posts and comments, and when you created or edited them.
      </li>
      <li>
        <strong>Technical data.</strong> Your IP address is used to limit how many requests can be
        made in a short time, which protects the site from abuse. These counters expire within an
        hour. The hosting provider may also keep standard server logs that include IP addresses.
      </li>
    </ul>

    <h2>Cookies and local storage</h2>
    <ul>
      <li>
        One cookie, <code>sessionId</code>, keeps you signed in. It is only set when you sign in and
        expires after 24 hours of inactivity, or 7 days if you tick Remember me.
      </li>
      <li>
        Your browser's local storage keeps your light or dark theme choice and unsaved drafts of
        posts you are writing. This stays on your device and is never sent to the server.
      </li>
      <li>There are no analytics, advertising or tracking cookies.</li>
    </ul>

    <h2>How it is used</h2>
    <p>
      Only to run the site: to log you in, show your posts and comments under your username, and
      prevent spam and abuse. Your data is not sold, rented or shared for marketing, and there are
      no ads or analytics.
    </p>

    <h2>What is public</h2>
    <p>
      Your username, profile page, posts and comments are public and can be seen by anyone,
      including search engines. Your email address is never shown publicly.
    </p>

    <h2>Where it is stored</h2>
    <p>
      The site and its database are hosted on Railway. Servers may be located outside Canada,
      including in the United States. Google sign-in is provided by Google, and Google's own
      privacy policy covers your Google account.
    </p>

    <h2>How long it is kept</h2>
    <p>
      Your account and content are kept for as long as your account exists, or until the site
      shuts down.
    </p>

    <h2>Your choices</h2>
    <p>
      You can edit or delete your posts and comments at any time. To see what data is held about
      you, correct it, or delete your account along with everything you have posted, email{' '}
      <ContactLink />. Requests are handled within 30 days.
    </p>

    <h2>Children</h2>
    <p>StackNova is not intended for anyone under 13.</p>

    <h2>Changes</h2>
    <p>
      If this policy changes, the new version will be posted here with a new date. See also the{' '}
      <Link to="/terms" className="link">Terms of Use</Link>.
    </p>

    <h2>Contact</h2>
    <p>Questions about privacy: <ContactLink />.</p>
  </LegalPage>
);

export default Privacy;
