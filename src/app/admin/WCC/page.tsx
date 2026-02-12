import React from "react";

import { Metadata } from "next";
import DefaultLayout from "@/components/Layouts/DefaultLaout";
import WCC from "@/components/Admin/WCC";




export const metadata: Metadata = {
  title: "Onaqt WFMS",

  icons: {
    icon: "/images/favicon.ico", // main favicon
  },
};

const Create: React.FC = () => {
  return (
    <DefaultLayout>
    <WCC />
    </DefaultLayout>
  );
};

export default Create;
