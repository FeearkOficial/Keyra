import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useCompany } from "./useCompany";
import { useTeamMembers } from "./useTeamMembers";

interface PayrollData {
  fixed_salary_cents: number;
  commission_total_cents: number;
  benefits_total_cents: number;
  gross_total_cents: number;
  contract_details: Array<{
    contract_id: string;
    contract_number: string;
    value_cents: number;
    commission_cents: number;
    client_name: string;
    property_title: string;
    date: string;
  }>;
}

export function usePayrollCalculation(userId: string, startDate: string, endDate: string) {
  const { data: company } = useCompany();

  return useQuery({
    queryKey: ["payroll-calculation", userId, startDate, endDate],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("calculate_broker_payment" as any, {
        _user_id: userId,
        _start_date: startDate,
        _end_date: endDate,
      });

      if (error) throw error;
      return (data?.[0] || null) as PayrollData | null;
    },
    enabled: !!userId && !!company,
    staleTime: 1000 * 60 * 5,
  });
}

export function useTeamPayroll(startDate: string, endDate: string) {
  const { data: company } = useCompany();
  const { data: members } = useTeamMembers();

  return useQuery({
    queryKey: ["team-payroll", company?.id, startDate, endDate],
    queryFn: async () => {
      if (!members) return [];

      const payrollPromises = members
        .filter((m) => m.is_active)
        .map(async (member) => {
          const { data } = await supabase.rpc("calculate_broker_payment" as any, {
            _user_id: member.user_id,
            _start_date: startDate,
            _end_date: endDate,
          });

          return {
            user_id: member.user_id,
            full_name: member.full_name,
            role: member.role,
            role_id: member.role_id,
            ...(data?.[0] || {} as PayrollData),
          };
        });

      return Promise.all(payrollPromises);
    },
    enabled: !!company && !!members,
    staleTime: 1000 * 60 * 5,
  });
}
