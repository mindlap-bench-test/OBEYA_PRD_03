import { useState, useCallback, useEffect } from "react";
import { OperationCount, DeviationRecord, WeeklyDeviationReport } from "@/types";
import { operationAPI } from "@/api/operationApi";

export function useOperationCounts() {
  const [counts, setCounts] = useState<OperationCount[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await operationAPI.getAllOperationCounts();
      setCounts(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch operation counts");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetch();
  }, [fetch]);

  return { counts, loading, error, refetch: fetch };
}

export function useOperationCountBySwitchId(switchId: string) {
  const [count, setCount] = useState<OperationCount | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await operationAPI.getOperationCount(switchId);
      setCount(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch operation count");
    } finally {
      setLoading(false);
    }
  }, [switchId]);

  useEffect(() => {
    if (switchId) {
      fetch();
    }
  }, [switchId, fetch]);

  return { count, loading, error, refetch: fetch };
}

export function useDeviations() {
  const [deviations, setDeviations] = useState<DeviationRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await operationAPI.getAllDeviations();
      setDeviations(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch deviations");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetch();
  }, [fetch]);

  return { deviations, loading, error, refetch: fetch };
}

export function useDeviationsBySwitch(switchId: string) {
  const [deviations, setDeviations] = useState<DeviationRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await operationAPI.getDeviationsBySwitch(switchId);
      setDeviations(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch deviations");
    } finally {
      setLoading(false);
    }
  }, [switchId]);

  useEffect(() => {
    if (switchId) {
      fetch();
    }
  }, [switchId, fetch]);

  return { deviations, loading, error, refetch: fetch };
}

export function useWeeklyReports() {
  const [reports, setReports] = useState<WeeklyDeviationReport[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await operationAPI.getAllWeeklyReports();
      setReports(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch reports");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetch();
  }, [fetch]);

  const generateReport = useCallback(
    async (weekStart: Date) => {
      setLoading(true);
      setError(null);
      try {
        const report = await operationAPI.generateWeeklyReport(weekStart);
        setReports((prev) => [report, ...prev]);
        return report;
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to generate report");
        throw err;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  return { reports, loading, error, refetch: fetch, generateReport };
}

export function useFrequentSwitchingDetection(switchId?: string, threshold: number = 10) {
  const [alerts, setAlerts] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const detect = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await operationAPI.detectFrequentSwitching(switchId, threshold);
      setAlerts(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to detect frequent switching");
    } finally {
      setLoading(false);
    }
  }, [switchId, threshold]);

  useEffect(() => {
    detect();
  }, [detect]);

  return { alerts, loading, error, refetch: detect };
}

export function useOperationalTrend(
  switchId: string,
  period: "day" | "week" | "month" = "week"
) {
  const [trend, setTrend] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await operationAPI.analyzeOperationalTrend(switchId, period);
      setTrend(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch trend");
    } finally {
      setLoading(false);
    }
  }, [switchId, period]);

  useEffect(() => {
    if (switchId) {
      fetch();
    }
  }, [switchId, period, fetch]);

  return { trend, loading, error, refetch: fetch };
}
