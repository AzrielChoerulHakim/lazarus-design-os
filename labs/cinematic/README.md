# Cinematic production lab
Isolated infrastructure experiment. Test real external photo acquisition on GitHub-hosted runners before attempting the Lazarus Dev promotional film. Uses Wikimedia Commons API, conservative permissive-license allowlist, original metadata, no credentials or paid downloads. Automated rights screening is not clearance: inspect source pages, depicted subjects and attribution before commercial publication.

Output: 6–12 eligible JPEGs, SHA256 manifest, attribution, silent 720p/30fps H.264 technical match-cut proof and ffprobe report. Fail below six images. Center crop and accelerating cuts only; no claim of Starknet-quality art direction, finished CV-to-website choreography, or music. Remotion deferred until acquisition works. Existing website, locked directions and main remain untouched.

Run: python3 -m unittest discover -s labs/cinematic -v; python3 labs/cinematic/pipeline.py --out /tmp/cinematic-proof. Remote: push to lab/cinematic-production; Actions > Cinematic asset and render lab > cinematic-proof artifact (7 days). No default-branch workflow dispatch needed. Rollback: revert isolated lab commit or abandon branch; no force push.
