'use client';
import Image from 'next/image';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { setToken, setUserInfo } from '@/lib/utils/cookies';
import { useMutation } from '@tanstack/react-query';
import { Formik, Form, Field, ErrorMessage } from "formik";
import { LoginFormValues, LoginPayload, LoginResponse } from '@/types/userauth';
import { LoginSchema } from '@/schemas/authSchemas';
import { loginUser } from '@/lib/api/auth/authApi';
import { toast } from 'sonner';
import { BeatLoader, PulseLoader } from 'react-spinners';
export default function LoginPage() {
    const router = useRouter();
    const [showPassword, setShowPassword] = useState(false);

    const { mutate, isPending } = useMutation<LoginResponse, Error, LoginFormValues>({
        mutationFn: loginUser,
        onError: (error: any) => {
            const errorMessage = error?.response?.data?.message || "Login failed!";
            toast.error(errorMessage);
        },
    });

    const handleSubmit = (values: LoginFormValues) => {

        mutate(values, {
            onSuccess: (response) => {
                if (response?.success && response?.data?.access_token) {
                    setUserInfo(response.data.user, values.rememberMe);
                    setToken(response.data.access_token, values.rememberMe);
                    toast.success(response.message || "Login successful!");
                    router.push("/admin/dashboard");
                } else {
                    toast.error(response.message || "Something went wrong!");
                }
            },
        });
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-[#F5F5F5]">
            <div className="w-screen h-screen bg-[#F5F5F5] rounded-lg">
                <div className="flex flex-col md:flex-row items-center justify-between w-full h-full bg-[#F5F5F5] rounded-lg shadow-lg">
                    <div className="w-full md:w-[50%] h-full flex flex-col justify-center items-center py-8">
                        <div className="p-6 w-full max-w-md">
                            <h1 className="text-4xl font-semibold text-[#1398EA] mb-4">Welcome!</h1>
                            <p className="text-l text-[#7A798E] mb-4">Enter your e-mail and password to sign in</p>


                            <Formik
                                initialValues={{
                                    email: "",
                                    password: "",
                                    rememberMe: false,
                                }}
                                validationSchema={LoginSchema}
                                onSubmit={handleSubmit}
                            >
                                {({ values, handleChange, handleBlur }) => (
                                    <Form>
                                        <div className="mt-8 mb-4">
                                            <label
                                                htmlFor="email"
                                                className="block text-xl text-[#000000] mb-2"
                                            >
                                                Email
                                            </label>
                                            <div className="relative">
                                                <input
                                                    type="email"
                                                    id="email"
                                                    name="email"
                                                    placeholder="Your Email"
                                                    value={values.email}
                                                    onChange={handleChange}
                                                    onBlur={handleBlur}
                                                    className="w-full pl-10 pr-4 py-2 border border-[#DDDDDD] rounded-lg text-[#000000] focus:outline-none focus:ring-2 focus:ring-[#DDDDDD] bg-white"
                                                />
                                                <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
                                                    <Image
                                                        src="/images/icon/email.svg"
                                                        alt="Email Icon"
                                                        width={18}
                                                        height={18}
                                                    />
                                                </div>
                                            </div>
                                            <ErrorMessage
                                                name="email"
                                                component="div"
                                                className="text-red-500 text-sm mt-1"
                                            />
                                        </div>

                                        <div className="my-4">
                                            <label
                                                htmlFor="password"
                                                className="block text-xl text-[#000000] mb-2"
                                            >
                                                Password
                                            </label>
                                            <div className="relative">
                                                <input
                                                    type={showPassword ? "text" : "password"}
                                                    id="password"
                                                    name="password"
                                                    placeholder="Your Password"
                                                    value={values.password}
                                                    onChange={handleChange}
                                                    onBlur={handleBlur}
                                                    className="w-full pl-10 pr-10 py-2 border border-[#DDDDDD] rounded-lg text-[#000000] focus:outline-none focus:ring-2 focus:ring-[#DDDDDD] bg-white"
                                                />
                                                <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
                                                    <Image
                                                        src="/images/icon/lock.svg"
                                                        alt="Password Icon"
                                                        width={17}
                                                        height={17}
                                                    />
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => setShowPassword(!showPassword)}
                                                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                                                >
                                                    <Image
                                                        src={
                                                            showPassword
                                                                ? "/images/icon/eye.svg"
                                                                : "/images/icon/eye-off.svg"
                                                        }
                                                        alt="Toggle Password Visibility"
                                                        width={20}
                                                        height={20}
                                                    />
                                                </button>
                                            </div>
                                            <ErrorMessage
                                                name="password"
                                                component="div"
                                                className="text-red-500 text-sm mt-1"
                                            />
                                        </div>

                                        <div className="flex items-center mb-6">
                                            <input
                                                type="checkbox"
                                                id="rememberMe"
                                                name="rememberMe"
                                                checked={values.rememberMe}
                                                onChange={handleChange}
                                                className="mr-2"
                                            />
                                            <label
                                                htmlFor="rememberMe"
                                                className="text-l text-[#000000]"
                                            >
                                                Remember Me
                                            </label>
                                        </div>

                                        <button
                                            type="submit"
                                            disabled={isPending}
                                            className="w-full py-3 my-4 rounded-xl bg-gradient-to-r from-[#05DFF8] via-[#158BE8] to-[#2B5DE6] text-white text-lg font-medium hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center justify-center gap-2"
                                        >
                                            {isPending ? (
                                                <>
                                                    <span>Processing</span>
                                                    <PulseLoader size={8} color="#fff" />
                                                </>
                                            ) : (
                                                "Sign In"
                                            )}
                                        </button>
                                    </Form>
                                )}
                            </Formik>
                        </div>
                    </div>

                    <div className="w-full h-full md:w-[50%] mt-6 md:mt-0 mb-0 p-10">
                        <div className="relative w-full h-full">
                            <Image
                                src="/images/homepage/homepage.png"
                                alt="Background"
                                layout="fill"
                                objectFit="cover"
                                className="rounded-lg"
                            />
                            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                                <Image
                                    src="/images/homepage/homelogo.svg"
                                    alt="Logo"
                                    width={500}
                                    height={500}
                                    className="object-contain"
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}