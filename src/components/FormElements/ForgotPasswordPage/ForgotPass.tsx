'use client';
import Image from 'next/image';
import { useMutation } from '@tanstack/react-query';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import { ForgotPasswordFormValues, ForgotPasswordResponse } from '@/types/userauth';
import { ForgotPasswordSchema } from '@/schemas/authSchemas';
import { requestPasswordReset } from '@/lib/api/auth/authApi';
import { toast } from 'sonner';
import { PulseLoader } from 'react-spinners';
import * as Yup from 'yup'; 


export default function ForgotPasswordPage() {

  const { mutate, isPending } = useMutation<
    ForgotPasswordResponse,
    Error,
    ForgotPasswordFormValues
  >({
    mutationFn: requestPasswordReset,
    onError: (error: any) => {
      const errorMessage =
        error?.response?.data?.message || 'Password reset failed!';
      toast.error(errorMessage);
    },
  });

  const handleSubmit = (values: ForgotPasswordFormValues) => {
    mutate(values, {
      onSuccess: (response) => {
        if (response?.success) {
          toast.success(response.message || 'Reset link sent!');
        } else {
          toast.error(response.message || 'Something went wrong!');
        }
      },
    });
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-[#F5F5F5]">
      <div className="w-screen h-screen bg-[#F5F5F5] rounded-lg">
        <div className="flex flex-col md:flex-row items-center justify-between w-full h-full bg-[#F5F5F5] rounded-lg shadow-lg">
          {/* --- Form Section (Left) --- */}
          <div className="w-full md:w-[50%] h-full flex flex-col justify-center items-center py-8">
            <div className="p-6 w-full max-w-md">
              <h1 className="text-4xl font-semibold text-[#1398EA] mb-4">
                Forgot Password?
              </h1>
              <p className="text-l text-[#7A798E] mb-4">
                Enter your e-mail to receive a reset link
              </p>

              <Formik
                initialValues={{
                  email: '',
                }}
                validationSchema={ForgotPasswordSchema}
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
                    <button
                      type="submit"
                      disabled={isPending}
                      className="w-full py-3 my-4 rounded-xl bg-gradient-to-r from-[#05DFF8] via-[#158BE8] to-[#2B5DE6] text-white text-lg font-medium hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                      {isPending ? (
                        <>
                          <span>Sending Link</span>
                          <PulseLoader size={8} color="#fff" />
                        </>
                      ) : (
                        'Send Reset Link'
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