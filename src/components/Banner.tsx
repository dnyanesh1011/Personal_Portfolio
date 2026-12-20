import Image from "next/image"

export function Banner() {
  return <div className="banner" aria-hidden="true">
    <Image src="/mountain.webp" fill priority sizes="(max-width: 800px) 100vw, 782px" alt=""/>
    <svg className="flight" viewBox="0 0 800 208" preserveAspectRatio="xMidYMid slice">
      <g className="flock" fill="#252620">
        {[[0,24,1],[23,12,.8],[40,2,.65],[26,36,.8],[58,45,.6]].map(([x,y,size],i) =>
          <g key={i} transform={`translate(${x} ${y}) scale(${size})`}>
            <path style={{animationDelay: -i * .21 + "s"}} d="M0 1Q-5 -6 -12 -4Q-6 -3 0 3Q6 -3 12 -4Q5 -6 0 1"/>
          </g>)}
      </g>
    </svg>
  </div>
}
