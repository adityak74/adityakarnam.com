/** @jsx jsx */
import * as React from "react"
import { HeadFC } from "gatsby"
import { jsx } from "theme-ui"
import Layout from "@lekoarts/gatsby-theme-minimal-blog/src/components/layout"
import Seo from "@lekoarts/gatsby-theme-minimal-blog/src/components/seo"
import { Page, Title, Section, Prose, TextLink, ed } from "../components/world-model/pages-systems-stack-now/editorial"

const PDF_URL = "/books/shipping-with-claude-practical-guide.pdf"

const ShippingWithClaudePage = () => (
  <Layout>
    <Page>
      <Title
        eyebrow="Practical guide · PDF, 23 pages"
        lede="How I build and release software with Claude: research in artifacts, goal-driven agents, ADRs, layered verification, PR stewardship, and a regular security cadence."
      >
        Shipping with Claude: A Practical Guide
      </Title>
      <Section>
        <Prose>
          <p>
            The short version is in the <TextLink to="/shipping-with-claude-practical-guide/">companion post</TextLink>.
            Read the full guide below, or <TextLink href={PDF_URL}>open it in a new tab</TextLink> if your browser can't render it
            inline. <a href={PDF_URL} download sx={{ color: ed.clay, textDecoration: `none` }}>Download the PDF</a> (about 480 KB).
          </p>
        </Prose>
      </Section>
      <Section>
        <iframe
          src={PDF_URL}
          title="Shipping with Claude: A Practical Guide"
          sx={{ display: `block`, width: `100%`, height: [`70vh`, `80vh`, `85vh`], border: `1px solid ${ed.hairline}`, borderRadius: `2px` }}
        />
      </Section>
    </Page>
  </Layout>
)

export default ShippingWithClaudePage

export const Head: HeadFC = () => (
  <Seo
    title="Shipping with Claude: A Practical Guide"
    description="A free, practical guide to building and releasing software with Claude: research, design docs, goals, ADRs, adversarial verification, PR stewardship, and security reviews."
    pathname="/shipping-with-claude/"
  />
)
