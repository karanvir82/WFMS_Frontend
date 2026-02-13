import React from "react";

import { Metadata } from "next";
import DefaultLayout from "@/components/Layouts/DefaultLaout";
import WorkDone from "@/components/Admin/WorkDone";



export const metadata: Metadata = {
  title: "Onaqt WFMS",

  icons: {
    icon: "/images/favicon.ico", // main favicon
  },
};

const Create: React.FC = () => {
  return (
    <DefaultLayout>
      <WorkDone />
    </DefaultLayout>
  );
};

export default Create;
