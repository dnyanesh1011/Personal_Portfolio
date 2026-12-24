import { createPageMetadata } from "@/lib/page-metadata"
import { FaXTwitter } from "react-icons/fa6"
import { Profile } from "@/components/Profile"
import { Calendar } from "@/components/Calendar"
import { Banner } from "@/components/Banner"
import { Github, Linkedin, Mail, FileDown, ArrowRight, ArrowUpRight } from "lucide-react"
import { Footer } from "@/components/RouteFrame"
import { Highlights } from "@/components/Highlights"
import { Stack } from "@/components/PortfolioControls"
import { WorkCard } from "@/components/Work"
import { work } from "@/data/work"
import { HapticLink } from "@/components/HapticLink"
import { HapticAnchor } from "@/components/HapticAnchor"
import { SessionQuote } from "@/components/SessionQuote"

export const metadata = createPageMetadata({
  title: "Dnyaneshwar Fulsundar | Software Engineer",
  description: "Mobile, desktop and web projects by Dnyaneshwar Fulsundar, including Finote’s transaction handling and TDrive’s Android backup engine.",
  path: "/",
})

const links = [
  { name: "GitHub", href: "https://github.com/dnyanesh1011", Icon: Github },
  { name: "LinkedIn", href: "https://www.linkedin.com/in/dnyaneshfulsundar/", Icon: Linkedin },
  { name: "Twitter", href: "https://x.com/dnyaanaa", Icon: FaXTwitter },
  { name: "Email", href: "mailto:dnyaneshwarxi@gmail.com", Icon: Mail },
  { name: "Resume", href: "/resume.pdf", Icon: FileDown },
]
export default function Home() {
  return <div id="home">


    <main className="frame sequence" id="main">
      <Banner/>
      <Profile/>
      <section id="about">
        <h2>About</h2>
        <ul>
          <li>I’m a final-year <strong>Computer Engineering</strong> student at Savitribai Phule Pune University. I build mobile, desktop and web applications.</li>
            <li>My recent work includes keeping wallet balances consistent in <HapticLink href="#finote">Finote</HapticLink> and making Android backups recover after interruptions in <HapticLink href="#tdrive">TDrive</HapticLink>.</li>
          <li>I work primarily with <strong>TypeScript, React Native and Go</strong>.</li>
        </ul>
      </section>
      <section id="contact">
        <h2>Contact</h2>
          <div className="contacts">{links.map(({ name, href, Icon }) => (
            <HapticAnchor key={name} className={`contact-${name.toLowerCase()}`} href={href} target={href.startsWith("https:") ? "_blank" : undefined} rel="noopener noreferrer" download={name === "Resume" ? "Dnyaneshwar_Fulsundar_Resume.pdf" : undefined}>
              <Icon aria-hidden="true"/><span>{name}<ArrowUpRight className="arrow" size={16}/></span>
            </HapticAnchor>
          ))}</div>
      </section>
      <section id="projects">
        <h2>Projects<HapticLink className="all-work" href="/projects">View all <ArrowUpRight size={16}/></HapticLink></h2>
        <div className="work">{work.slice(0, 4).map(item => <div id={item.id} key={item.id}><WorkCard item={item}/></div>)}</div>
      </section>
      <section id="stack"><Stack/></section>
      <section id="activity"><h2>GitHub Activity</h2><Calendar/></section>
      <Highlights/>
      <section className="reach">
        <h2>Scrolled Too Far</h2>
        <div><p></p>
          <HapticLink className="pill" href="/contact">Let’s Talk <ArrowRight size={18}/></HapticLink>
        </div>
      </section>
      <figure className="signature">
        <SessionQuote/>
      </figure>
      <Footer/>
    </main>
  </div>
}
