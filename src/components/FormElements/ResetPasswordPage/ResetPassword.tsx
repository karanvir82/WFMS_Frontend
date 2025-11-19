'use client';
import Image from 'next/image';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation } from '@tanstack/react-query';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import { ResetPasswordFormValues, UpdateUserResponse } from '@/types/userauth';
import { ResetPasswordSchema } from '@/schemas/authSchemas';
import { toast } from 'sonner';
import { PulseLoader } from 'react-spinners';
import { supabase } from '@/lib/supabaseClient';
import * as Yup from 'yup';

export default function ResetPasswordPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [isCheckingSession, setIsCheckingSession] = useState(true);
  const [sessionError, setSessionError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    const initializeReset = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session && mounted) {
        setIsCheckingSession(false);
        return;
      }

      const hash = window.location.hash;
      if (!hash && !session && mounted) {
        setSessionError('Invalid or expired link. Please request a new one.');
        setIsCheckingSession(false);
        return;
      }

      setTimeout(() => {
        if (mounted && isCheckingSession) {
             supabase.auth.getSession().then(({ data }) => {
                if (!data.session && mounted) {
                    setSessionError('Link expired or invalid.');
                    toast.error('The password reset link is invalid or has expired. Please request a new one.');
                    setIsCheckingSession(false);
                }
             });
        }
      }, 3000);
    };

    initializeReset();

    const { data: authListener } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (!mounted) return;

      console.log('Auth Event:', event); 
      if (event === 'PASSWORD_RECOVERY' || event === 'SIGNED_IN' || session) {
        setSessionError(null);
        setIsCheckingSession(false);
      } else if (event === 'SIGNED_OUT') {
        const { data } = await supabase.auth.getSession();
        if (!data.session) {
           if (isCheckingSession) {
               setSessionError('Invalid or expired link. Please request a new one.');
               setIsCheckingSession(false);
           }
        }
      }
    });

    return () => {
      mounted = false;
      authListener.subscription.unsubscribe();
    };
  }, []);

  const { mutate, isPending } = useMutation<
    UpdateUserResponse,
    Error,
    string
  >({
    mutationFn: async (newPassword) => {
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (error) throw new Error(error.message);
      return { success: true, message: 'Password updated successfully!' };
    },
    onError: (error: any) => {
      toast.error(error?.message || 'Failed to update password.');
    },
  });

  const handleSubmit = (values: ResetPasswordFormValues) => {
    if (sessionError) {
      toast.error('Cannot reset password due to a session error.');
      return;
    }

    mutate(values.password, {
      onSuccess: (response) => {
        if (response?.success) {
          toast.success(response.message);
          supabase.auth.signOut();
          router.push('/login');
        }
      },
    });
  };

  if (isCheckingSession) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#F5F5F5]">
        <div className="flex flex-col items-center">
          <PulseLoader size={15} color="#1398EA" />
          <p className="mt-4 text-gray-500">Verifying secure link...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-[#F5F5F5]">
      <div className="w-screen h-screen bg-[#F5F5F5] rounded-lg">
        <div className="flex flex-col md:flex-row items-center justify-between w-full h-full bg-[#F5F5F5] rounded-lg shadow-lg">
          <div className="w-full md:w-[50%] h-full flex flex-col justify-center items-center py-8">
            <div className="p-6 w-full max-w-md">
              <h1 className="text-4xl font-semibold text-[#1398EA] mb-4">
                Set New Password
              </h1>
              <p className="text-l text-[#7A798E] mb-4">
                Enter and confirm your new password below.
              </p>

              {sessionError && (
                <div className="p-4 mb-4 text-sm text-red-800 rounded-lg bg-red-100">
                  <span className="font-medium">Error:</span> {sessionError}
                </div>
              )}

              <Formik
                initialValues={{ password: '', confirmPassword: '' }}
                validationSchema={ResetPasswordSchema}
                onSubmit={handleSubmit}
              >
                {({ values, handleChange, handleBlur }) => (
                  <Form>
                    <div className="mt-8 mb-4">
                      <label
                        htmlFor="password"
                        className="block text-xl text-[#000000] mb-2"
                      >
                        New Password
                      </label>
                      <div className="relative">
                        <input
                          type={showPassword ? 'text' : 'password'}
                          id="password"
                          name="password"
                          placeholder="Your New Password"
                          value={values.password}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          className="w-full pl-10 pr-10 py-2 border border-[#DDDDDD] rounded-lg text-[#000000] focus:outline-none focus:ring-2 focus:ring-[#DDDDDD] bg-white"
                          disabled={!!sessionError}
                        />
                        <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
                          <Image
                            src="/images/icon/lock.svg"
                            alt="Icon"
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
                                ? '/images/icon/eye.svg'
                                : '/images/icon/eye-off.svg'
                            }
                            alt="Toggle"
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

                    <div className="my-4">
                      <label
                        htmlFor="confirmPassword"
                        className="block text-xl text-[#000000] mb-2"
                      >
                        Confirm Password
                      </label>
                      <div className="relative">
                        <input
                          type={showConfirmPassword ? 'text' : 'password'}
                          id="confirmPassword"
                          name="confirmPassword"
                          placeholder="Confirm New Password"
                          value={values.confirmPassword}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          className="w-full pl-10 pr-10 py-2 border border-[#DDDDDD] rounded-lg text-[#000000] focus:outline-none focus:ring-2 focus:ring-[#DDDDDD] bg-white"
                          disabled={!!sessionError}
                        />
                        <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
                          <Image
                            src="/images/icon/lock.svg"
                            alt="Icon"
                            width={17}
                            height={17}
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setShowConfirmPassword(!showConfirmPassword)
                          }
                          className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                        >
                          <Image
                            src={
                              showConfirmPassword
                                ? '/images/icon/eye.svg'
                                : '/images/icon/eye-off.svg'
                            }
                            alt="Toggle"
                            width={20}
                            height={20}
                          />
                        </button>
                      </div>
                      <ErrorMessage
                        name="confirmPassword"
                        component="div"
                        className="text-red-500 text-sm mt-1"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={isPending || !!sessionError}
                      className="w-full py-3 my-4 rounded-xl bg-gradient-to-r from-[#05DFF8] via-[#158BE8] to-[#2B5DE6] text-white text-lg font-medium hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                      {isPending ? (
                        <>
                          <span>Updating...</span>
                          <PulseLoader size={8} color="#fff" />
                        </>
                      ) : (
                        'Reset Password'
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