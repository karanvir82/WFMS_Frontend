import React from "react";

import { Metadata } from "next";
import DefaultLayout from "@/components/Layouts/DefaultLaout";
import WorkDoneContainer from "@/components/Admin/workdone_folder";


export const metadata: Metadata = {
  title: "Onaqt WFMS",

  icons: {
    icon: "/images/favicon.ico", // main favicon
  },
};

const Create: React.FC = () => {
  return (
    <DefaultLayout>
<WorkDoneContainer/>
    </DefaultLayout>
  );
};

export default Create;
