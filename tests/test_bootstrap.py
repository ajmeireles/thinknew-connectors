import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

class BootstrapTests(unittest.TestCase):
    def test_required_documents(self):
        for name in ('AGENTS.md','CONTRIBUTING.md','SECURITY.md','docs/STATUS.md','docs/VALIDATION.md','docs/ARCHITECTURE.md','connectors/openhands/README.md'):
            self.assertTrue((ROOT / name).is_file(), name)
    def test_secret_file_exclusions(self):
        rules = (ROOT / '.gitignore').read_text().splitlines()
        for rule in ('.env','.env.*','!.env.example','.dev.vars','*.pem','*.key'):
            self.assertIn(rule, rules)
    def test_synthetic_example(self):
        self.assertIn('OPENHANDS_API_KEY=example-not-a-real-key', (ROOT / '.env.example').read_text().splitlines())
