import { createRole, fetchFeaturesAccessLevels, updateCreateRole } from "@/lib/api/featureAccess/accessFeatureApi";
import { FeaturesAccessLevelsResponse, RoleCreatedResponse, UpdateRoleResponse } from "@/types/acessFeatures";
import { useQuery } from "@tanstack/react-query";
import { useMutation } from "@tanstack/react-query";


export const useAccessFeatures = () => {
    return useQuery<FeaturesAccessLevelsResponse, Error>({
        queryKey: ["featuresAccessLevels"],
        queryFn: fetchFeaturesAccessLevels,
    });
};

export const useCreateRole = () => {
    return useMutation<RoleCreatedResponse, Error, any>({
        mutationFn: (payload) => createRole(payload),

    });
};

export const useUpdateRole = (role_id: number) => {
    return useMutation<UpdateRoleResponse, Error, any>({
        mutationFn: (payload) => updateCreateRole(role_id, payload),
    });
};
