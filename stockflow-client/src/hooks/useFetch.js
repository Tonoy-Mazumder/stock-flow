import { useCallback, useEffect, useState } from "react";
import api, { errorText } from "../api/axios";

export default function useFetch(url) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  const reload = useCallback(
    () =>
      url
        ? api.get(url)
            .then((res) => { setData(res.data.data); setError(""); })
            .catch((e) => setError(errorText(e)))
        : Promise.resolve(),
    [url]
  );

  useEffect(() => { reload(); }, [reload]);

  return { data, error, loading: Boolean(url) && !data && !error, reload };
}
