import { RouteFrame } from "@/components/RouteFrame"
import { ContactForm } from "./ContactForm"
import { createPageMetadata } from "@/lib/page-metadata"

export const metadata = createPageMetadata({
  title: "Contact | Dnyaneshwar Fulsundar",
  description: "Contact Dnyaneshwar Fulsundar about software engineering roles, projects and collaboration.",
  path: "/contact",
})

export default function Contact() {
  return <RouteFrame title="Let’s Connect" intro="Have a project or an engineering role in mind?">
    <ContactForm/>
  </RouteFrame>
}
