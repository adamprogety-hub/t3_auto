"use client";

import { useEffect, useState } from "react";
import { pageMotion } from "@/components/folio/Flow";
import { Closing } from "@/components/folio/Editorial";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Services } from "@/components/sections/services";
import { WhyUs } from "@/components/sections/why-us";
import { Vendors } from "@/components/sections/vendors";
import type { ServiceId } from "@/components/folio/services";
import { Configurator } from "@/components/sections/configurator";
import { Cooperation } from "@/components/sections/cooperation";
import { ProjectWorkflow } from "@/components/sections/process";
import { LeadMagnet } from "@/components/sections/lead-magnet";
import { FAQ } from "@/components/sections/faq";
import { Contacts } from "@/components/sections/contacts";

export default function Home() {
  const [service, setService] = useState("");
  const [direction, setDirection] = useState<ServiceId>("cabinet");
  const [officeIndex, selectOffice] = useState(0);
  useEffect(pageMotion, []);
  return (
    <>
      <Navbar />
      <main className="flex-1">
        <Services request={setService} configure={setDirection} />
        <WhyUs officeIndex={officeIndex} selectOffice={selectOffice} />
        <ProjectWorkflow request={setService} />
        <Vendors request={setService} />
        <Configurator request={setService} direction={direction} configure={setDirection} />
        <Cooperation />
        <LeadMagnet />
        <FAQ />
        <Contacts officeIndex={officeIndex} selectOffice={selectOffice} service={service} clearService={() => setService("")} />
        <Closing />
      </main>
      <Footer />
    </>
  );
}
