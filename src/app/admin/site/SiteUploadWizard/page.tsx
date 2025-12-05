import React from "react";
import Link from "next/link";
import Image from "next/image";
import Breadcrumb from "@/components/Breadcrumbs/Breadcrumb";
import DefaultLayout from "@/components/Layouts/DefaultLaout";
import SiteUploadWizard from "@/components/Admin/AdminSite/SiteUploadWizard";

const Create: React.FC = () => {
  return (
    <DefaultLayout>

      <SiteUploadWizard />
    </DefaultLayout>
  );
};

export default Create;
