import React from "react";
import DefaultLayout from "@/components/Layouts/DefaultLaout";
import UsersUpload from "@/components/Admin/AdminUsers/UsersUpload";

const Create: React.FC = () => {
    return (
        <DefaultLayout>
            <UsersUpload />
        </DefaultLayout>
    );
};

export default Create;
