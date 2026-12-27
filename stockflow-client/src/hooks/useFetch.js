import { useCallback, useEffect, useState } from "react";
import api, { errorText } from "../api/axios";

export default function useFetch(url) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  const reload = useCallback(
    () => api.get(url)
      .then((res) => { setData(res.data.data); setError(""); })
      .catch((e) => setError(errorText(e))),
    [url]
  );

  useEffect(() => { reload(); }, [reload]);

  return { data, error, loading: !data && !error, reload };
}
