"use client";
import React, { useState, useEffect, useRef } from "react";
import PermissionSection from "./UserRoles";
import { useRouter, useSearchParams } from "next/navigation";
import {
  useAccessFeatures,
  useCreateRole,
  useUpdateRole,
} from "@/hooks/useAccessFeatures";
import { useAuthSession } from "@/hooks/useAuthSession";
import { toast } from "sonner";
import Breadcrumbs from "../Breadcrumbs/Breadcrumb";
import {
  createRoleHref,
  createRoleLabel,
  editRoleHref,
  editRoleLabel,
  roleHref,
  roleLabel,
} from "@/utils/breadCrumbsConstant";

interface RoleSection {
  title: string;
  permissions: { [key: string]: boolean };
}

const EditRole: React.FC = () => {
  const { token, userInfo, status: sessionStatus } = useAuthSession();

  const [roleName, setRoleName] = useState("");
  const [description, setDescription] = useState("");
  const [features, setFeaturesList] = useState<
    { id: number; feature_name: string }[]
  >([]);
  const [access_levels, setAccessLevels] = useState<
    { id: number; access_name: string }[]
  >([]);
  const [roleSections, setRoleSections] = useState<RoleSection[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [modalMessage, setModalMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [roleId, setRoleId] = useState<number | null>(null);
  const router = useRouter();
  const searchParams = useSearchParams();

  // Network calls now use react-query hooks

  // Refs for click-outside functionality
  const modalRef = useRef<HTMLDivElement>(null);

  // Shimmer Components
  const ShimmerInput = () => (
    <div className="space-y-2">
      <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-20 animate-pulse"></div>
      <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-full animate-pulse"></div>
    </div>
  );

  const ShimmerTextarea = () => (
    <div className="space-y-2">
      <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-24 animate-pulse"></div>
      <div className="h-20 bg-gray-200 dark:bg-gray-700 rounded w-full animate-pulse"></div>
    </div>
  );

  const ShimmerPermissionSection = () => (
    <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 space-y-4 animate-pulse">
      <div className="h-5 bg-gray-200 dark:bg-gray-700 rounded w-32"></div>
      <div className="grid grid-cols-5 gap-4">
        {Array.from({ length: 5 }).map((_, index) => (
          <div key={index} className="space-y-2">
            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-16"></div>
            <div className="h-4 w-4 bg-gray-200 dark:bg-gray-700 rounded"></div>
          </div>
        ))}
      </div>
    </div>
  );

  const ShimmerButtons = () => (
    <div className="flex justify-end space-x-4">
      <div className="h-10 bg-gray-200 dark:bg-gray-700 rounded w-20 animate-pulse"></div>
      <div className="h-10 bg-gray-200 dark:bg-gray-700 rounded w-16 animate-pulse"></div>
    </div>
  );

  // Click outside functionality for modal
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (modalRef.current && !modalRef.current.contains(target) && showModal) {
        closeModal();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showModal]);

  // Handle Escape key to close modal
  useEffect(() => {
    const handleEscapeKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && showModal) {
        closeModal();
      }
    };

    document.addEventListener("keydown", handleEscapeKey);
    return () => {
      document.removeEventListener("keydown", handleEscapeKey);
    };
  }, [showModal]);

  const {
    data,
    isLoading: accessLoading,
    error: accessError,
  } = useAccessFeatures();
  const createRoleMutation = useCreateRole();
  const updateRoleMutation = useUpdateRole(roleId ?? 0);
  const fetchedFeatures = data?.data?.features;
  const fetchedAccessLevels = data?.data?.access_levels;

  useEffect(() => {
    if (sessionStatus === "loading" || !token) return;

    setLoading(true);

    if (accessError) {
      setLoading(false);
      toast.error("Failed to load role data. Please try again.");
      return;
    }

    if (!accessLoading && fetchedFeatures && fetchedAccessLevels) {
      setFeaturesList(fetchedFeatures);
      setAccessLevels(fetchedAccessLevels);

      let initializedSections: RoleSection[] = fetchedFeatures.map(
        (feature: any) => {
          const emptyPermissions: { [key: string]: boolean } = {};
          fetchedAccessLevels.forEach((level: any) => {
            emptyPermissions[level.access_name] = false;
          });
          return {
            title: feature.feature_name,
            permissions: emptyPermissions,
          };
        }
      );

      // Use sessionStorage role data if roleId param exists
      const roleIdParam = searchParams ? searchParams.get("roleId") : null;
      if (roleIdParam) {
        const roleDataStr = sessionStorage.getItem("editRoleData");
        if (roleDataStr) {
          try {
            const role = JSON.parse(roleDataStr);
            setIsEditing(true);
            setRoleId(role.id);
            setRoleName(role.role_name);
            setDescription(role.description || "");

            initializedSections = initializedSections.map((section) => {
              const roleFeature = role.features?.find(
                (f: any) => f.feature_name === section.title
              );
              if (roleFeature) {
                const permissions = { ...section.permissions };
                roleFeature.access_levels.forEach((access: any) => {
                  if (permissions.hasOwnProperty(access.access)) {
                    permissions[access.access] = true;
                  }
                });
                return { ...section, permissions };
              }
              return section;
            });
          } catch (e) {
            // fallback: treat as create
            setIsEditing(false);
            setRoleId(null);
            setRoleName("");
            setDescription("");
          }
        }
      }

      setRoleSections(initializedSections);
      setLoading(false);
    }
  }, [
    sessionStatus,
    token,
    searchParams,
    fetchedFeatures,
    fetchedAccessLevels,
    accessLoading,
    accessError,
  ]);

  const handlePermissionChange = (
    index: number,
    updatedPermissions: { [key: string]: boolean }
  ) => {
    setRoleSections((prevSections) => {
      const newSections = [...prevSections];
      newSections[index] = {
        ...newSections[index],
        permissions: updatedPermissions,
      };
      return newSections;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (sessionStatus === "loading" || !token) {
      toast.error(
        sessionStatus === "loading"
          ? "Please wait for authentication."
          : "Please log in to continue."
      );
      return;
    }

    setIsSubmitting(true);

    const featureIdMap = Object.fromEntries(
      features.map((f) => [f.feature_name, f.id])
    );
    const accessLevelMap = Object.fromEntries(
      access_levels.map((al) => [al.access_name, al.id])
    );

    const featuresPayload = roleSections.map((section) => {
      const access = Object.entries(section.permissions).map(
        ([perm, value]) => ({
          id: accessLevelMap[perm],
          have_access: value,
        })
      );
      const accessLevelIds = access
        .filter((a) => a.have_access)
        .map((a) => a.id);
      const isActive = access.some((a) => a.have_access) ? 1 : 0;
      return {
        feature_id: featureIdMap[section.title],
        is_active: isActive,
        access: access,
        access_level_id: accessLevelIds,
      };
    });

    if (!roleName.trim()) {
      toast.error("Role name is required.");
      return;
    }

    const hasAnyAccess = featuresPayload.some(
      (feature) => feature.is_active === 1
    );
    if (!hasAnyAccess) {
      toast.error("At least one permission must be selected.");
      return;
    }

    const payload = {
      role_name: roleName,
      description,
      features: featuresPayload,
    };

    const mutation = isEditing ? updateRoleMutation : createRoleMutation;
    mutation.mutate(payload, {
      onSuccess: (data: any) => {
        toast.success(
          data?.message ||
            `Role ${isEditing ? "updated" : "created"} successfully!`
        );
        setTimeout(() => {
          setShowModal(false);
          router.push("/admin/userroles");
        }, 2000);
      },
      onError: (error: any) => {
        toast.error(
          error?.message || `Failed to ${isEditing ? "update" : "create"} role.`
        );
      },
      onSettled: () => {
        setIsSubmitting(false);
      },
    });
  };

  const closeModal = () => {
    setShowModal(false);
    setModalMessage("");
  };

  // Loading state for session
  if (sessionStatus === "loading") {
    return (
      <div className=" w-full bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">
            Loading session...
          </p>
        </div>
      </div>
    );
  }

  if (sessionStatus !== "authenticated") {
    return (
      <div className="w-full bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            Authentication Required
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            Please log in to access this page.
          </p>
          <button
            onClick={() => router.push("/")}
            className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 transition-colors duration-200"
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className=" justify-items-start justify-start bg-white dark:bg-gray-900 p-4">
        {/* Header Shimmer */}
        <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-24 mb-4 animate-pulse"></div>

        <div className="w-[75%] bg-white dark:bg-gray-800">
          <div className="space-y-6">
            {/* Role Name Input Shimmer */}
            <ShimmerInput />

            {/* Description Textarea Shimmer */}
            <ShimmerTextarea />

            {/* Permission Sections Shimmer */}
            {Array.from({ length: 4 }).map((_, index) => (
              <ShimmerPermissionSection key={`permission-shimmer-${index}`} />
            ))}

            {/* Action Buttons Shimmer */}
            <ShimmerButtons />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container bg-white dark:bg-gray-900 pb-1.5">
      <div className="flex items-center justify-between mt-[-10px]">
        <h2 className="relative inline-block text-xl 2xl:text-2xl text-[#000] font-medium  dark:text-gray-100 mb-2 ">
          {isEditing ? "Edit Role" : "Create Role"}
        </h2>
        <div className="flex space-x-1">
          {isEditing ? (
            <Breadcrumbs
              items={[
                { label: roleLabel, href: roleHref },
                {
                  label: editRoleLabel,
                  href: editRoleHref({
                    id: roleId,
                    role_name: roleName,
                    description: description,
                    features: roleSections.map((section) => ({
                      feature_name: section.title,
                      access_levels: Object.entries(section.permissions)
                        .filter(([_, value]) => value)
                        .map(([access]) => ({ access })),
                    })),
                  }),
                },
              ]}
            />
          ) : (
            <Breadcrumbs
              items={[
                { label: roleLabel, href: roleHref },
                { label: createRoleLabel, href: createRoleHref },
              ]}
            />
          )}
        </div>
      </div>

      <div className="w-[75%] bg-white dark:bg-gray-800">
        {/* Submission Loading Overlay */}
        {isSubmitting && (
          <div className="absolute inset-0 bg-white bg-opacity-75 dark:bg-gray-900 dark:bg-opacity-75 flex items-center justify-center z-10 rounded-lg">
            <div className="flex flex-col items-center">
              <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4"></div>
              <p className="text-gray-600 dark:text-gray-400">
                {isEditing ? "Updating Role..." : "Creating Role..."}
              </p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 relative">
          <div>
            <label
              htmlFor="roleName"
              className="block text-base font-normal text-black dark:text-gray-300 mb-0.5"
            >
              Role Name*
            </label>
            <input
              type="text"
              id="roleName"
              value={roleName}
              onChange={(e) => setRoleName(e.target.value)}
              disabled={isSubmitting}
              className="w-full px-2 py-2 font-normal border border-[#e3e3e3] dark:border-[#e5e5e5] rounded-sm focus:outline-none focus:ring-2 focus:ring-[#1763D0] focus:border-[#1763D0] dark:bg-gray-700 dark:text-white placeholder-[#b1b1b1] text-black text-sm "
              placeholder="Role Name"
              required
            />
          </div>
          <div>
            <label
              htmlFor="description"
              className="block text-base font-normal text-black dark:text-gray-300 mb-0.5"
            >
              Description
            </label>
            <textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={isSubmitting}
              className="w-full px-2 pt-2 font-normal border border-[#e3e3e3] dark:border-[#e5e5e5] rounded-sm focus:outline-none focus:ring-2 focus:ring-[#1763D0] focus:border-[#1763D0] dark:bg-gray-700 dark:text-white placeholder-[#b1b1b1] text-black text-sm"
              placeholder="Enter a description for this role"
              rows={3}
            />
          </div>
          {roleSections.map((section, index) => (
            <PermissionSection
              key={index}
              title={section.title}
              permissions={section.permissions}
              accessLevels={access_levels}
              onChange={(updatedPermissions) =>
                handlePermissionChange(index, updatedPermissions)
              }
              isSubmitting={isSubmitting}
            />
          ))}
          <div className="flex justify-end space-x-1">
            <button
              type="submit"
              disabled={isSubmitting}
              className={`px-5 py-1 text-sm font-medium text-white bg-[#1763D0] border border-transparent rounded-md hover:bg-[#1763D0] focus:outline-none focus:ring-offset-2 focus:ring-[#1763D0] disabled:opacity-50 disabled:cursor-not-allowed transition-colors  ${isSubmitting ? "opacity-50 cursor-not-allowed" : ""}`}
            >
              {isSubmitting ? (
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 border border-white border-t-transparent rounded-sm animate-spin"></div>
                  {isEditing ? "Updating..." : "Saving..."}
                </div>
              ) : isEditing ? (
                "UPDATE"
              ) : (
                "SAVE"
              )}
            </button>
            <button
              type="button"
              className={`px-4 py-1 text-sm font-medium text-black dark:text-gray-300 bg-white dark:bg-[#e5e5e5] border border-[#e3e3e3] dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-offset-2 focus:ring-black transition-colors
                ${isSubmitting ? "opacity-50 cursor-not-allowed" : ""}`}
              onClick={() => router.push("/admin/userroles")}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 border border-gray-400 border-t-transparent rounded-sm animate-spin"></div>
                  Cancel
                </div>
              ) : (
                "CANCEL"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditRole;
