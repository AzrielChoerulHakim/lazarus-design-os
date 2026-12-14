import unittest
from pipeline import candidate, safe_url, frames

def sample(license="CC BY 4.0", url="https://upload.wikimedia.org/a.jpg"):
    return {"pageid": 1, "title": "File:Example.jpg", "imageinfo": [{"url": url,
      "descriptionurl": "https://commons.wikimedia.org/wiki/File:Example.jpg",
      "mime": "image/jpeg", "width": 1600, "height": 1200,
      "extmetadata": {"LicenseShortName": {"value": license},
      "LicenseUrl": {"value": "https://creativecommons.org/licenses/by/4.0/"},
      "Artist": {"value": "<b>Author</b>"}}}]}

class Tests(unittest.TestCase):
    def test_accept(self):
        self.assertEqual(candidate(sample())["author"], "Author")
    def test_reject_license(self):
        for lic in ("CC BY-NC 4.0", "CC BY-SA 4.0", "Unknown"):
            self.assertIsNone(candidate(sample(lic)))
    def test_reject_host(self):
        self.assertIsNone(candidate(sample(url="https://upload.wikimedia.org.evil.test/a")))
        self.assertFalse(safe_url("http://upload.wikimedia.org/a", "upload.wikimedia.org"))
    def test_restriction(self):
        p=sample()
        p["imageinfo"][0]["extmetadata"]["Restrictions"]={"value":"trademark"}
        self.assertIsNone(candidate(p))
    def test_timing(self):
        f=frames(12)
        self.assertEqual(len(f),12)
        self.assertEqual(f,sorted(f,reverse=True))
        self.assertGreaterEqual(min(f),4)
