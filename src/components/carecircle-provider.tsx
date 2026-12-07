import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { getCareCircle } from "@/lib/carecircle.functions";

function useCareCircleState() {
  const [userId, setUserId] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const queryClient = useQueryClient();
  const load = useServerFn(getCareCircle);
  useEffect(() => {
    let alive = true;
    const refresh = async () => {
      const { data } = await supabase.auth.getUser();
      if (alive) {
        setUserId(data.user?.id ?? null);
        setReady(true);
      }
    };
    void refresh();
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (["SIGNED_IN", "SIGNED_OUT", "USER_UPDATED"].includes(event)) {
        if (event === "SIGNED_OUT") {
          setUserId(null);
          queryClient.removeQueries({ queryKey: ["carecircle"] });
        } else {
          void refresh();
          void queryClient.invalidateQueries({ queryKey: ["carecircle"] });
        }
      }
    });
    return () => {
      alive = false;
      data.subscription.unsubscribe();
    };
  }, [queryClient]);
  const query = useQuery({
    queryKey: ["carecircle", userId],
    queryFn: () => load(),
    enabled: Boolean(userId),
    refetchInterval: userId ? 30000 : false,
  });
  return {
    userId,
    ready,
    data: query.data,
    loading: Boolean(userId) && query.isPending,
    error: query.error,
    refresh: () => queryClient.invalidateQueries({ queryKey: ["carecircle"] }),
  };
}
type CareCircleState = ReturnType<typeof useCareCircleState>;
const Context = createContext<CareCircleState | null>(null);
export function CareCircleProvider({ children }: { children: ReactNode }) {
  const value = useCareCircleState();
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
export function useCareCircle() {
  const value = useContext(Context);
  if (!value) throw new Error("CareCircle provider missing");
  return value;
}
