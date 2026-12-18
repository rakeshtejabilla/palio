import { useEffect, useState } from "react";
import {
  Alert,
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  MenuItem,
  Radio,
  RadioGroup,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import {
  getAllClassesApi,
  getBatchAcademicYearsApi,
  getBatchUsersApi,
  promoteBatchApi,
} from "../../service/services/palioManagementApi";

/** "2025-2026" -> "2026-2027" */
const nextYear = (year) => {
  const m = /^(\d{4})-(\d{4})$/.exec(year || "");
  return m ? `${+m[1] + 1}-${+m[2] + 1}` : "";
};

/** Suggests "7-A 2026-27" from "6-A 2025-26" */
const suggestName = (name, year) => {
  const short = year ? `${year.slice(0, 4)}-${year.slice(7)}` : "";
  const bumped = name
    .replace(/\d{4}-\d{2,4}/, "")
    .replace(/^(\d+)/, (n) => String(+n + 1))
    .trim();
  return short ? `${bumped} ${short}` : bumped;
};

/**
 * Moves the students of one batch and year to next year's batch and class.
 * Their accounts, login IDs and results stay; the old batch becomes history.
 */
const PromoteBatchDialog = ({ open, batches, onClose, onPromoted }) => {
  const [fromId, setFromId] = useState("");
  const [years, setYears] = useState([]);
  const [fromYear, setFromYear] = useState("");
  const [students, setStudents] = useState(null);
  const [toYear, setToYear] = useState("");
  const [target, setTarget] = useState("new");
  const [toName, setToName] = useState("");
  const [toId, setToId] = useState("");
  const [classes, setClasses] = useState([]);
  const [classId, setClassId] = useState("");
  const [endOld, setEndOld] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setFromId("");
    setYears([]);
    setFromYear("");
    setStudents(null);
    setTarget("new");
    setToId("");
    setClassId("");
    setEndOld(true);
    setError("");
    getAllClassesApi()
      .then((res) => setClasses(res?.data?.getAllClasses || []))
      .catch(() => setError("Classes could not be loaded."));
  }, [open]);

  const chooseBatch = async (id) => {
    setFromId(id);
    setFromYear("");
    setStudents(null);
    const res = await getBatchAcademicYearsApi(id);
    const list = [...(res?.data?.getBatchAcademicYears || [])].sort().reverse();
    setYears(list);
    if (list.length) chooseYear(id, list[0]);
  };

  const chooseYear = async (id, year) => {
    setFromYear(year);
    setToYear(nextYear(year));
    const from = batches.find((b) => b.id === id);
    setToName(suggestName(from?.name || "", nextYear(year)));
    setStudents(null);
    const res = await getBatchUsersApi(id, [year]);
    setStudents(
      (res?.data?.getBatchUsers || []).filter((u) => u.status === "active").length
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      setError("");
      const res = await promoteBatchApi({
        from_batch_id: fromId,
        from_academic_year: fromYear,
        ...(target === "new"
          ? { to_batch_name: toName.trim() }
          : { to_batch_id: toId }),
        to_academic_year: toYear.trim(),
        class_id: classId,
        end_old_classes: endOld,
      });
      if (res?.errors?.length) throw new Error(res.errors[0].message);
      const r = res.data.promoteBatch;
      const cls = classes.find((c) => c.class_id === classId)?.name;
      onPromoted(
        `${r.moved} student${r.moved === 1 ? "" : "s"} moved to '${r.batch_name}' for ${toYear}` +
          (r.already_there ? ` (${r.already_there} were already there)` : "") +
          `. Next: assign the ${cls} subjects to this batch on the Palio page.`
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const ready =
    fromId &&
    fromYear &&
    students > 0 &&
    /^\d{4}-\d{4}$/.test(toYear.trim()) &&
    toYear.trim() !== fromYear &&
    classId !== "" &&
    (target === "new" ? toName.trim() : toId);

  return (
    <Dialog open={open} onClose={() => !saving && onClose()} maxWidth="sm" fullWidth>
      <form onSubmit={handleSubmit}>
        <DialogTitle>Promote Batch to Next Year</DialogTitle>
        <DialogContent>
          <Stack spacing={2.5} sx={{ mt: 1 }}>
            <Typography variant="body2" color="text.secondary">
              Moves the students to a batch for the new academic year and class.
              Their accounts, login IDs and results are kept.
            </Typography>

            <Stack direction="row" spacing={2}>
              <TextField
                select
                fullWidth
                label="From batch"
                value={fromId}
                onChange={(e) => chooseBatch(e.target.value)}
              >
                {batches.map((b) => (
                  <MenuItem key={b.id} value={b.id}>
                    {b.name}
                  </MenuItem>
                ))}
              </TextField>
              <TextField
                select
                label="Current year"
                value={fromYear}
                onChange={(e) => chooseYear(fromId, e.target.value)}
                disabled={!years.length}
                sx={{ width: 190, flexShrink: 0 }}
              >
                {years.map((y) => (
                  <MenuItem key={y} value={y}>
                    {y}
                  </MenuItem>
                ))}
              </TextField>
            </Stack>
            {fromId && !years.length && (
              <Alert severity="info">This batch has no students yet.</Alert>
            )}
            {students === 0 && (
              <Alert severity="info">
                No active students in this batch for {fromYear}. They may already be promoted.
              </Alert>
            )}
            {students > 0 && (
              <Typography variant="body2">
                <b>{students}</b> student{students === 1 ? "" : "s"} will be moved.
              </Typography>
            )}

            <RadioGroup row value={target} onChange={(e) => setTarget(e.target.value)}>
              <FormControlLabel value="new" control={<Radio />} label="Create a new batch" />
              <FormControlLabel value="existing" control={<Radio />} label="Use an existing batch" />
            </RadioGroup>
            {target === "new" ? (
              <TextField
                fullWidth
                label="New batch name"
                value={toName}
                onChange={(e) => setToName(e.target.value)}
                helperText="For example 7-A 2026-27"
              />
            ) : (
              <TextField
                select
                fullWidth
                label="To batch"
                value={toId}
                onChange={(e) => setToId(e.target.value)}
              >
                {batches
                  .filter((b) => b.id !== fromId)
                  .map((b) => (
                    <MenuItem key={b.id} value={b.id}>
                      {b.name}
                    </MenuItem>
                  ))}
              </TextField>
            )}

            <Stack direction="row" spacing={2}>
              <TextField
                fullWidth
                label="New academic year"
                value={toYear}
                onChange={(e) => setToYear(e.target.value)}
                helperText="Format 2026-2027"
              />
              <TextField
                select
                fullWidth
                label="Class for the new year"
                value={classId}
                onChange={(e) => setClassId(e.target.value)}
              >
                {classes.map((c) => (
                  <MenuItem key={c.class_id} value={c.class_id}>
                    {c.name}
                  </MenuItem>
                ))}
              </TextField>
            </Stack>

            <FormControlLabel
              control={<Checkbox checked={endOld} onChange={(e) => setEndOld(e.target.checked)} />}
              label="Remove their old class and its subjects (results are kept)"
            />
            {error && <Alert severity="error">{error}</Alert>}
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" variant="contained" disabled={saving || !ready}>
            {saving ? "Promoting..." : "Promote"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default PromoteBatchDialog;
