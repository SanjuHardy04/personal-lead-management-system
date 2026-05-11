# Universal Error Handling Patterns

## Circuit Breaker

Prevent cascading failures when a downstream service is unreliable.

```python
from enum import Enum
from datetime import datetime, timedelta
from typing import Callable, TypeVar

T = TypeVar('T')

class CircuitState(Enum):
    CLOSED = "closed"       # Normal — requests pass through
    OPEN = "open"           # Failing — requests rejected immediately
    HALF_OPEN = "half_open" # Recovery — one request allowed through to test

class CircuitBreaker:
    def __init__(
        self,
        failure_threshold: int = 5,
        timeout: timedelta = timedelta(seconds=60),
        success_threshold: int = 2
    ):
        self.failure_threshold = failure_threshold
        self.timeout = timeout
        self.success_threshold = success_threshold
        self.failure_count = 0
        self.success_count = 0
        self.state = CircuitState.CLOSED
        self.last_failure_time = None

    def call(self, func: Callable[[], T]) -> T:
        if self.state == CircuitState.OPEN:
            if datetime.now() - self.last_failure_time > self.timeout:
                self.state = CircuitState.HALF_OPEN
                self.success_count = 0
            else:
                raise Exception("Circuit breaker is OPEN — request rejected")

        try:
            result = func()
            self._on_success()
            return result
        except Exception:
            self._on_failure()
            raise

    def _on_success(self):
        self.failure_count = 0
        if self.state == CircuitState.HALF_OPEN:
            self.success_count += 1
            if self.success_count >= self.success_threshold:
                self.state = CircuitState.CLOSED

    def _on_failure(self):
        self.failure_count += 1
        self.last_failure_time = datetime.now()
        if self.failure_count >= self.failure_threshold:
            self.state = CircuitState.OPEN

# Usage
circuit_breaker = CircuitBreaker()

def fetch_data():
    return circuit_breaker.call(lambda: external_api.get_data())
```

---

## Error Aggregation

Collect multiple errors instead of failing on the first (useful for form validation).

```typescript
class ErrorCollector {
  private errors: Error[] = [];

  add(error: Error): void {
    this.errors.push(error);
  }

  hasErrors(): boolean {
    return this.errors.length > 0;
  }

  throw(): never {
    if (this.errors.length === 1) throw this.errors[0];
    throw new AggregateError(this.errors, `${this.errors.length} errors occurred`);
  }
}

// Usage: validate all fields before failing
function validateUser(data: any): User {
  const errors = new ErrorCollector();

  if (!data.email) {
    errors.add(new ValidationError('Email is required'));
  } else if (!isValidEmail(data.email)) {
    errors.add(new ValidationError('Email is invalid'));
  }

  if (!data.name || data.name.length < 2) {
    errors.add(new ValidationError('Name must be at least 2 characters'));
  }

  if (!data.age || data.age < 18) {
    errors.add(new ValidationError('Age must be 18 or older'));
  }

  if (errors.hasErrors()) errors.throw();
  return data as User;
}
```

---

## Graceful Degradation

Provide fallback functionality when a primary operation fails.

```python
from typing import Optional, Callable, TypeVar

T = TypeVar('T')

def with_fallback(
    primary: Callable[[], T],
    fallback: Callable[[], T],
    log_error: bool = True
) -> T:
    """Try primary; fall back on any error."""
    try:
        return primary()
    except Exception as e:
        if log_error:
            logger.error(f"Primary failed, using fallback: {e}")
        return fallback()

# Usage
def get_user_profile(user_id: str) -> UserProfile:
    return with_fallback(
        primary=lambda: fetch_from_cache(user_id),
        fallback=lambda: fetch_from_database(user_id)
    )

# Multiple fallbacks (waterfall)
def try_fn(func: Callable[[], Optional[T]]) -> Optional[T]:
    try:
        return func()
    except Exception:
        return None

def get_exchange_rate(currency: str) -> float:
    return (
        try_fn(lambda: api_provider_1.get_rate(currency))
        or try_fn(lambda: api_provider_2.get_rate(currency))
        or try_fn(lambda: cache.get_rate(currency))
        or DEFAULT_RATE
    )
```
