"use client"

import Script from "next/script"

export default function HeadScript() {
  return (
    <>
      {/* Add any scripts that need to be loaded in the head */}
      <Script
        id="admin-analytics"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: `
            // Example analytics or monitoring code
            console.log('Admin analytics initialized');
            
            // You could add Google Analytics, Hotjar, or other tracking scripts here
            // Example:
            // (function(h,o,t,j,a,r){
            //   h.hj=h.hj||function(){(h.hj.q=h.hj.q||[]).push(arguments)};
            //   h._hjSettings={hjid:YOUR_HJID,hjsv:6};
            //   a=o.getElementsByTagName('head')[0];
            //   r=o.createElement('script');r.async=1;
            //   r.src=t+h._hjSettings.hjid+j+h._hjSettings.hjsv;
            //   a.appendChild(r);
            // })(window,document,'https://static.hotjar.com/c/hotjar-','.js?sv=');
          `,
        }}
      />
    </>
  )
}
