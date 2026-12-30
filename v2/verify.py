"""Execute this portfolio's two checked-in notebooks and verify the plotted numbers.

Run with Python 3.11+. The notebook cells load the pinned public AETHER
extracts unless the current working directory already has the source CSVs.
"""
import io
import json
from contextlib import redirect_stdout
from math import isclose
from pathlib import Path

HERE = Path(__file__).resolve().parent


def run_notebook(name):
    path = HERE / (name + ".ipynb")
    document = json.loads(path.read_text(encoding="utf-8"))
    namespace = {}
    for cell in document["cells"]:
        if cell["cell_type"] != "code":
            continue
        stdout = io.StringIO()
        with redirect_stdout(stdout):
            exec(compile("".join(cell["source"]), str(path), "exec"), namespace)
        expected = "".join(line for output in cell["outputs"] for line in output["text"])
        if stdout.getvalue() != expected:
            raise ValueError(f"Unexpected output in {name}, {cell['id']}")
    return namespace


def check(expected, actual, label):
    matches = all(isclose(a, b, abs_tol=1e-6)
                  for a, b in zip(expected, actual, strict=True))
    if not matches:
        raise ValueError("Data mismatch in " + label)
    print(f"{label} matched {len(expected)} observations")


def main():
    source = (HERE / "data.js").read_text(encoding="utf-8")
    plotted = json.loads(source.split("const samples = ", 1)[1].strip().removesuffix(";"))
    hub = run_notebook("ercot")
    for name in hub["rules"]:
        daily = hub["score"](name)[4]
        check(daily, plotted["daily"][name], name)
    for name in ("rt", "da"):
        check([float(row[name]) for row in hub["ledger"]], plotted[name], name)
    zone = run_notebook("toronto")
    check(zone["x"], plotted["spreads"], "Toronto")
    print("All notebook outputs and plots agree.")


if __name__ == "__main__":
    main()
