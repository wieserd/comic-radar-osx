"""
Comic Radar OS - GitHub Actions Test Summary Generator
tools/generate_test_summary.py

Parses JUnit XML output from pytest and outputs an interactive Markdown
dashboard with module breakdowns and expandable list of all test cases to $GITHUB_STEP_SUMMARY.
"""

import os
import sys
import xml.etree.ElementTree as ET


def generate_summary(xml_path: str = "test-results.xml") -> str:
    if not os.path.exists(xml_path):
        return f"⚠️ Test report file `{xml_path}` was not found."

    try:
        tree = ET.parse(xml_path)
        root = tree.getroot()
    except Exception as e:
        return f"⚠️ Failed to parse test results XML: {e}"

    suite = root if root.tag == "testsuite" else root.find("testsuite")
    if suite is None:
        return "⚠️ No `<testsuite>` found in test results XML."

    total = int(suite.attrib.get("tests", 0))
    failures = int(suite.attrib.get("failures", 0))
    errors = int(suite.attrib.get("errors", 0))
    skipped = int(suite.attrib.get("skipped", 0))
    exec_time = float(suite.attrib.get("time", 0.0))
    passed = total - failures - errors - skipped

    cases = root.findall(".//testcase")
    modules = {}
    for c in cases:
        cls = c.attrib.get("classname", "tests")
        name = c.attrib.get("name", "test")
        t = float(c.attrib.get("time", 0.0))
        is_fail = c.find("failure") is not None or c.find("error") is not None
        is_skip = c.find("skipped") is not None
        status = "failed" if is_fail else ("skipped" if is_skip else "passed")
        modules.setdefault(cls, []).append((name, t, status))

    lines = []
    lines.append("# 🧪 Pytest Suite Execution Report")
    lines.append("")

    status_badge = "✅ **100% Passed (All Green)**" if (failures == 0 and errors == 0) else "❌ **Failures Detected**"
    lines.append("| Total Tests | Passed | Failed | Skipped | Total Duration | Final Status |")
    lines.append("| :---: | :---: | :---: | :---: | :---: | :---: |")
    lines.append(f"| **{total}** | **{passed}** | **{failures + errors}** | **{skipped}** | **{exec_time:.2f}s** | {status_badge} |")
    lines.append("")

    lines.append("### 📦 Test Modules Breakdown")
    lines.append("")
    lines.append("| Module | Tests | Duration | Status |")
    lines.append("| :--- | :---: | :---: | :---: |")

    for mod, test_list in sorted(modules.items()):
        mod_total = len(test_list)
        mod_fail = sum(1 for _, _, st in test_list if st == "failed")
        mod_time = sum(t for _, t, _ in test_list)
        short_mod = mod.replace("tests.", "")
        icon = "✅ Pass" if mod_fail == 0 else f"❌ {mod_fail} Fail"
        lines.append(f"| `{short_mod}.py` | {mod_total} | {mod_time:.2f}s | {icon} |")

    lines.append("")
    lines.append(f"<details><summary><b>🔍 Click to view all {total} individual test cases</b></summary>")
    lines.append("")
    lines.append("| Status | Test Name | Module | Duration |")
    lines.append("| :---: | :--- | :--- | :---: |")

    for mod, test_list in sorted(modules.items()):
        short_mod = mod.replace("tests.", "")
        for name, t, st in test_list:
            if st == "failed":
                icon = "❌ Fail"
            elif st == "skipped":
                icon = "⚠️ Skip"
            else:
                icon = "✅ Pass"
            lines.append(f"| {icon} | `{name}` | `{short_mod}` | {t:.3f}s |")

    lines.append("")
    lines.append("</details>")
    lines.append("")

    return "\n".join(lines)


def main():
    xml_file = sys.argv[1] if len(sys.argv) > 1 else "test-results.xml"
    summary_md = generate_summary(xml_file)

    step_summary_env = os.environ.get("GITHUB_STEP_SUMMARY")
    if step_summary_env:
        with open(step_summary_env, "a", encoding="utf-8") as f:
            f.write(summary_md + "\n")
        print("Generated GitHub Step Summary successfully!")
    else:
        print(summary_md)


if __name__ == "__main__":
    main()
