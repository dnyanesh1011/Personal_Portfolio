import { RouteFrame } from "@/components/RouteFrame"
import { ContactForm } from "./ContactForm"

export const metadata = { title: "Contact | Dnyaneshwar Fulsundar" }

export default function Contact() {
  return <RouteFrame title="Let’s Connect" intro="Have a project or an engineering role in mind?">
    <ContactForm/>
  </RouteFrame>
}
