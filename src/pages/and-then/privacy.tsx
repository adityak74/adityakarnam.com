/** @jsx jsx */
import * as React from "react"
import type { HeadFC, PageProps } from "gatsby"
import { Link } from "gatsby"
import { jsx } from "theme-ui"
import Layout from "@lekoarts/gatsby-theme-minimal-blog/src/components/layout"
import Seo from "@lekoarts/gatsby-theme-minimal-blog/src/components/seo"
import { TextLink, ed } from "../../components/world-model/pages-systems-stack-now/editorial"
import { REPO, own } from "../../components/and-then/look"

type Kids = { children: React.ReactNode }

const H2 = ({ children, id }: Kids & { id?: string }) => (
  <h2 id={id} sx={{ fontFamily: own, fontWeight: 400, fontSize: `1.6rem`, letterSpacing: 0, lineHeight: 1.25, mt: 5, mb: 3, scrollMarginTop: `80px` }}>{children}</h2>
)
const P = ({ children }: Kids) => <p sx={{ fontSize: `18px`, lineHeight: 1.7, mt: 0, mb: 3, maxWidth: `64ch` }}>{children}</p>
const List = ({ children }: Kids) => (
  <ul sx={{ fontSize: `18px`, lineHeight: 1.7, pl: `1.2em`, mt: 0, mb: 3, maxWidth: `64ch`, "li + li": { mt: 2 } }}>{children}</ul>
)

const PrivacyPage: React.FC<PageProps> = () => (
  <Layout>
    <style dangerouslySetInnerHTML={{ __html: `@font-face{font-family:"And Then";src:url(/and-then/AndThen-Regular.woff2) format("woff2");font-display:swap}` }} />
    <article sx={{ color: ed.ink, pb: 5 }}>
      <Link to="/and-then/" sx={{ color: ed.clay, fontSize: `15px` }}>And Then</Link>
      <h1 sx={{ fontFamily: own, fontWeight: 400, fontSize: `clamp(2.2rem, 6vw, 3.4rem)`, letterSpacing: 0, lineHeight: 1.1, mt: 3, mb: 3 }}>Privacy</h1>
      <P>
        And Then is a writing app for Mac and Windows, made by Aditya Karnam. I run no server for it. I cannot see your writing, your
        name or how you use the app, because none of it is sent to me. There are no accounts, no analytics and no ads.
      </P>
      <P>This page says what the app keeps on your computer, what leaves it, and when. Last changed on 31 December 2026.</P>

      <H2>What stays on your computer</H2>
      <P>
        Your drafts, notes, voice recordings, drawings, films and snapshots are ordinary files in your Library folder,
        under Application Support › And Then on a Mac, and in your local app data folder, under And Then, on Windows. The
        dictionary works offline, and voice notes are turned into words on your own computer. Settings stay on your computer too. Sign-in keys are kept in your Mac’s keychain, or in Windows
        Credential Manager.
      </P>

      <P>
        The app uses the microphone only between your click and your next one, or until ten minutes are up. The recording is kept with the piece it belongs to. When you remove a voice
        note, its recording is wiped a few seconds later.
      </P>

      <H2>What goes to the assistant you choose</H2>
      <P>
        When you use a lens, or the app draws a panel or reads the story, it sends the passage, some of the text around it, the
        title and your question. For drawings and the story it also sends notes about the people, places and events so far.
      </P>
      <List>
        <li>
          It goes to the assistant set in Settings, such as Claude or Codex, through the command line tool you installed and under your own
          account. That company’s terms and privacy policy apply to it.
        </li>
        <li>If your assistant is a model that runs on your computer, the text stays there.</li>
        <li>
          Drawing and story reading can start by themselves when you pause. You can turn off either one in Settings › Writing.
        </li>
        <li>
          When you finish a voice note, its words and the line beside it are sent to get a few tags. The recording is not. You can turn this off in
          Settings › Writing.
        </li>
        <li>
          A fact check searches the web through your assistant. With Codex, And Then also opens the pages it cites, to
          check that they exist. Those sites see a visit from your internet address, as they would if you clicked the link.
        </li>
      </List>

      <H2 id="google-drive">Google Drive</H2>
      <P>Google Drive is off unless you connect it. If you do, this is all the app does with your Google account:</P>
      <List>
        <li>
          <b>What it can reach.</b> It asks for one permission, <code>drive.file</code>. That covers the files And Then makes
          and a folder you choose for them. It cannot see the rest of your Drive.
        </li>
        <li>
          <b>What it uses.</b> It creates, reads and updates your And Then library there, so that it is the same on each of
          your computers. It reads your email address to show which account is connected, and the name of the folder you chose.
        </li>
        <li>
          <b>Where it goes.</b> Straight between your computer and Google. The sign-in is kept in your Mac’s keychain or Windows Credential Manager. I never
          receive your files, your address or your sign-in.
        </li>
        <li>
          <b>Who else sees it.</b> Nobody, with one exception: a draft that came to your computer through Drive is treated like any other
          draft, so a passage goes to your assistant when you use the features above. Your Google data is not sold, not used for ads, and not used by
          And Then to train any model.
        </li>
        <li>
          <b>How to stop.</b> Disconnect in Settings › Sync. That removes the sign-in from your computer and asks Google to cancel
          it. You can also remove And Then at <TextLink href="https://myaccount.google.com/connections">your Google account’s connections</TextLink>. The
          files stay in your Drive until you delete them.
        </li>
      </List>
      <P>
        And Then’s use and transfer of information received from Google APIs to any other app will adhere to
        the <TextLink href="https://developers.google.com/terms/api-services-user-data-policy">Google API Services User Data Policy</TextLink>, including
        the Limited Use requirements.
      </P>

      <H2>Other cloud folders</H2>
      <P>
        If you sync through iCloud Drive, Dropbox or another folder, And Then only writes files into that folder. The company behind it
        moves them, under its own policy.
      </P>

      <H2>Agents you connect</H2>
      <P>
        An agent you connect to the app, such as Claude Code, can read any piece in your library, with its notes, the words of its voice notes and its story, and
        see a picture of the window. It cannot change your drafts. What it does with them depends on that agent. And Then connects none by itself.
      </P>

      <H2>Downloads and this website</H2>
      <P>
        The app is downloaded from GitHub, and this website is served by Cloudflare. Both see ordinary technical details of a visit, such as your
        internet address. The website has no analytics of its own. From version 0.1.2,
        the app asks GitHub whether there is a newer version, when it opens and about once an hour while it is open. GitHub sees your internet address and the version you have, and nothing
        about you or your writing. You can turn this off in Settings › Writing.
      </P>

      <H2>Deleting everything</H2>
      <P>
        Disconnect Google Drive if you use it, quit the app, then delete the And Then folder in Application Support and the app itself. On Windows, uninstall And Then, then
        delete the And Then folder in your local app data folder (<code>%LOCALAPPDATA%</code>). If you synced, delete
        the And Then folder there as well.
      </P>

      <H2>Changes and questions</H2>
      <P>
        If the app starts to do something new with your writing, this page will change first, and the date at the top with it. The
        app’s <TextLink href={REPO}>code is public</TextLink>, so anyone can check what is written here. Questions go
        to <a href="mailto:contact@adityakarnam.com" sx={{ color: ed.clay }}>contact@adityakarnam.com</a>.
      </P>
    </article>
  </Layout>
)

export default PrivacyPage

export const Head: HeadFC = () => (
  <Seo
    title="And Then: privacy"
    description="What the And Then writing app keeps on your computer, what leaves it and when, and what it does with Google Drive."
    pathname="/and-then/privacy/"
    image="/and-then/og.png"
  />
)
