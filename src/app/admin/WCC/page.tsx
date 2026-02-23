import React from "react";

import { Metadata } from "next";
import DefaultLayout from "@/components/Layouts/DefaultLaout";

import WccContainer from "@/components/Admin/wcc_folder";

export const metadata: Metadata = {
  title: "Onaqt WFMS",

  icons: {
    icon: "/images/favicon.ico", // main favicon
  },
};

const Create: React.FC = () => {
  return (
    <DefaultLayout>
      <WccContainer />
    </DefaultLayout>
  );
};

export default Create;
