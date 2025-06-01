# python_script.py  -- dummy workload for Phase 3
import sys, time, json, random

# Read jobId from argv (1st argument), default to "no-id" if missing
job_id = sys.argv[1] if len(sys.argv) > 1 else "no-id"
# Read payload JSON from argv (2nd argument), default to {} if missing
payload = json.loads(sys.argv[2]) if len(sys.argv) > 2 else {}

# Print a “Job started” message
print(f"--- Job {job_id} started ---", flush=True)
print(f"Payload: {payload}", flush=True)

# Simulate five “steps,” one second apart
for step in range(1, 6):
    time.sleep(1)               # wait 1 second to simulate work
    if random.random() < 0.25:   # 25% chance of an error on this step
        # Print an error line to stderr
        print(f"[ERROR] Step {step} hiccup", file=sys.stderr, flush=True)
    else:
        # Print a normal info line to stdout
        print(f"[INFO]  Step {step} OK", flush=True)

# Randomly choose an exit code: 0 (success) 80% of the time, 1 (failure) 20% of the time
exit_code = 0 if random.random() < 0.8 else 1
print(f"--- Job {job_id} finished (code {exit_code}) ---", flush=True)
sys.exit(exit_code)
