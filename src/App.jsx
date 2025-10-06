import React, { useMemo, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend,
} from "recharts";

// Sample data (replace by CSV import)
const SAMPLE_DATA = [
  { client: "Acme Corp", date: "2025-07-01", hours: 120, spend: 8000, savings: 15000, project: "Automation A" },
  { client: "Acme Corp", date: "2025-08-01", hours: 80, spend: 5500, savings: 9000, project: "Optimization B" },
  { client: "Beta LLC", date: "2025-07-01", hours: 40, spend: 2500, savings: 4000, project: "Pilot C" },
  { client: "Beta LLC", date: "2025-09-01", hours: 60, spend: 3800, savings: 7000, project: "Scale D" },
  { client: "Gamma SA", date: "2025-06-01", hours: 200, spend: 12000, savings: 18000, project: "Full Rollout" },
];

function formatCurrency(n) {
  return n == null ? "-" : n.toLocaleString(undefined, { style: "currency", currency: "USD", maximumFractionDigits: 0 });
}

export default function App() {
  const [data, setData] = useState(SAMPLE_DATA);
  const [clientFilter, setClientFilter] = useState("All");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [search, setSearch] = useState("");
  const [sortKey, setSortKey] = useState("savings");
  const [sortDir, setSortDir] = useState("desc");

  const clients = useMemo(() => ["All", ...Array.from(new Set(data.map((d) => d.client)))], [data]);

  const filtered = useMemo(() => {
    return data
      .filter((r) => (clientFilter === "All" ? true : r.client === clientFilter))
      .filter((r) => (fromDate ? r.date >= fromDate : true))
      .filter((r) => (toDate ? r.date <= toDate : true))
      .filter((r) => {
        if (!search) return true;
        const s = search.toLowerCase();
        return r.client.toLowerCase().includes(s) || (r.project || "").toLowerCase().includes(s);
      })
      .map((r) => ({ ...r, roi: r.savings && r.spend ? ((r.savings - r.spend) / r.spend) * 100 : 0 }));
  }, [data, clientFilter, fromDate, toDate, search]);

  const sorted = useMemo(() => {
    const arr = [...filtered];
    arr.sort((a, b) => {
      const av = a[sortKey] ?? 0;
      const bv = b[sortKey] ?? 0;
      return sortDir === "asc" ? av - bv : bv - av;
    });
    return arr;
  }, [filtered, sortKey, sortDir]);

  const overview = useMemo(() => {
    const totalSpend = filtered.reduce((s, r) => s + (r.spend || 0), 0);
    const totalSavings = filtered.reduce((s, r) => s + (r.savings || 0), 0);
    const totalHours = filtered.reduce((s, r) => s + (r.hours || 0), 0);
    const roiPct = totalSpend ? ((totalSavings - totalSpend) / totalSpend) * 100 : 0;
    return { totalSpend, totalSavings, totalHours, roiPct };
  }, [filtered]);

  const trend = useMemo(() => {
    const map = {};
    filtered.forEach((r) => {
      const key = r.date.slice(0, 7);
      if (!map[key]) map[key] = { month: key, savings: 0, spend: 0, roi: 0 };
      map[key].savings += r.savings || 0;
      map[key].spend += r.spend || 0;
    });
    return Object.values(map)
      .map((m) => ({ ...m, roi: m.spend ? ((m.savings - m.spend) / m.spend) * 100 : 0 }))
      .sort((a, b) => a.month.localeCompare(b.month));
  }, [filtered]);

  const handleCSV = (text) => {
    const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    const header = lines.shift().split(",").map(h => h.trim());
    const idx = (key) => header.indexOf(key);
    const parsed = lines.map(line => {
      const cols = line.split(",");
      return {
        client: cols[idx("client")] || "",
        date: cols[idx("date")] || "",
        hours: Number(cols[idx("hours")] || 0),
        spend: Number(cols[idx("spend")] || 0),
        savings: Number(cols[idx("savings")] || 0),
        project: cols[idx("project")] || "",
      };
    });
    setData(parsed);
  };

  return (
    <div className="app">
      <div className="container">
        <header className="header">
          <div>
            <h1>Client Finance ROI Dashboard</h1>
            <p className="muted">Invisible Technologies</p>
          </div>
          <div className="logo">Invisible</div>
        </header>

        <section className="kpis">
          <div className="card">
            <div className="label">Total Savings</div>
            <div className="value">{formatCurrency(overview.totalSavings)}</div>
            <div className="muted small">for selected filters</div>
          </div>
          <div className="card">
            <div className="label">Total Spend</div>
            <div className="value">{formatCurrency(overview.totalSpend)}</div>
            <div className="muted small">for selected filters</div>
          </div>
          <div className="card">
            <div className="label">Total Work (hours)</div>
            <div className="value">{overview.totalHours}</div>
            <div className="muted small">ROI: {overview.roiPct.toFixed(1)}%</div>
          </div>
        </section>

        <section className="controls card">
          <div className="controls-row">
            <div className="field">
              <label>Client</label>
              <select value={clientFilter} onChange={(e) => setClientFilter(e.target.value)}>
                {clients.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="field">
              <label>From</label>
              <input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} />
            </div>
            <div className="field">
              <label>To</label>
              <input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} />
            </div>
            <div className="field flex">
              <label>Search</label>
              <input placeholder="client or project" value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            <div className="field">
              <label>Sort by</label>
              <select value={sortKey} onChange={(e) => setSortKey(e.target.value)}>
                <option value="savings">Savings</option>
                <option value="spend">Spend</option>
                <option value="hours">Hours</option>
                <option value="roi">ROI</option>
                <option value="date">Date</option>
              </select>
            </div>
            <div className="field">
              <label>Direction</label>
              <select value={sortDir} onChange={(e) => setSortDir(e.target.value)}>
                <option value="desc">Desc</option>
                <option value="asc">Asc</option>
              </select>
            </div>
            <div className="field file">
              <label>CSV Import</label>
              <input type="file" accept="text/csv" onChange={async (e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                const text = await f.text();
                handleCSV(text);
              }} />
            </div>
          </div>
        </section>

        <section className="charts">
          <div className="card chart">
            <h3>ROI Trend</h3>
            <div style={{ width: "100%", height: 260 }}>
              <ResponsiveContainer>
                <LineChart data={trend}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="roi" name="ROI %" stroke="#4f46e5" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="card chart">
            <h3>Savings / Spend by Month</h3>
            <div style={{ width: "100%", height: 260 }}>
              <ResponsiveContainer>
                <BarChart data={trend}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="savings" name="Savings" />
                  <Bar dataKey="spend" name="Spend" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>

        <section className="card table">
          <h3>Clients & Projects</h3>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Client</th>
                  <th>Project</th>
                  <th>Date</th>
                  <th>Hours</th>
                  <th>Spend</th>
                  <th>Savings</th>
                  <th>ROI %</th>
                </tr>
              </thead>
              <tbody>
                {sorted.map((r, i) => (
                  <tr key={i}>
                    <td>{r.client}</td>
                    <td>{r.project}</td>
                    <td>{r.date}</td>
                    <td>{r.hours}</td>
                    <td>{formatCurrency(r.spend)}</td>
                    <td>{formatCurrency(r.savings)}</td>
                    <td>{r.roi ? r.roi.toFixed(1) : "-"}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <footer className="muted small">Tip: CSV header should be: client,date,hours,spend,savings,project</footer>
      </div>
    </div>
  );
}
