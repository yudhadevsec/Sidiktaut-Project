# Sidiktaut CLI

Check a link from the terminal. Traces redirects, asks VirusTotal for
detections, and can save a text report.

## Install

```bash
pip install -r requirements.txt
```

Set `VT_API_KEY` in your environment or in a `.env` file next to
`sidiktaut.py`. Never commit the key.

## Use

```bash
python sidiktaut.py -u example.com
python sidiktaut.py -u example.com -d -o report.txt
python sidiktaut.py
```

- `-u, --url`: URL to scan.
- `-d, --detail`: show the full vendor report.
- `-o, --output`: save the report to a text file.

Without arguments it runs interactively. A URL VirusTotal has not seen
yet is submitted first, then you check again after a short wait.
