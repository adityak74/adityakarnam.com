/** @jsx jsx */
import * as React from "react"
import { HeadFC } from "gatsby"
import { jsx } from "theme-ui"
import Layout from "@lekoarts/gatsby-theme-minimal-blog/src/components/layout"
import Seo from "@lekoarts/gatsby-theme-minimal-blog/src/components/seo"
import PdfPagePreview from "../components/PdfPagePreview"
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
            Flip through every page below (swipe, or use the arrow keys), or <TextLink href={PDF_URL}>open the PDF in a new tab</TextLink>. <a href={PDF_URL} download sx={{ color: ed.clay, textDecoration: `none` }}>Download the PDF</a> (about 480 KB).
          </p>
        </Prose>
      </Section>
      <Section>
        <PdfPagePreview
          base="/books/shipping-with-claude-pages"
          pages={23}
          title="Shipping with Claude: A Practical Guide"
          pdfUrl={PDF_URL}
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
