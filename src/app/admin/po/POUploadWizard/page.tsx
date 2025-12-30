import React from "react";
import Link from "next/link";
import Image from "next/image";
import Breadcrumb from "@/components/Breadcrumbs/Breadcrumb";
import DefaultLayout from "@/components/Layouts/DefaultLaout";
import POUploadWizard from "@/components/Admin/po/POUploadWizard";

const Create: React.FC = () => {
  return (
    <DefaultLayout>
      <POUploadWizard />
    </DefaultLayout>
  );
};

export default Create;
