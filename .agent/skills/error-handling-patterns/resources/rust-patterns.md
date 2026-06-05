# Rust Error Handling Patterns

## Result and Option Types

```rust
use std::fs::File;
use std::io::{self, Read};

// Result with ? operator
fn read_file(path: &str) -> Result<String, io::Error> {
    let mut file = File::open(path)?;
    let mut contents = String::new();
    file.read_to_string(&mut contents)?;
    Ok(contents)
}

// Custom error types
#[derive(Debug)]
enum AppError {
    Io(io::Error),
    Parse(std::num::ParseIntError),
    NotFound(String),
    Validation(String),
}

impl From<io::Error> for AppError {
    fn from(error: io::Error) -> Self {
        AppError::Io(error)
    }
}

// Combining custom error with ?
fn read_number_from_file(path: &str) -> Result<i32, AppError> {
    let contents = read_file(path)?; // Auto-converts io::Error via From
    let number = contents.trim().parse()
        .map_err(AppError::Parse)?;
    Ok(number)
}
```

## Option for Nullable Values

```rust
fn find_user(id: &str) -> Option<User> {
    users.iter().find(|u| u.id == id).cloned()
}

// Combining Option and Result
fn get_user_age(id: &str) -> Result<u32, AppError> {
    find_user(id)
        .ok_or_else(|| AppError::NotFound(id.to_string()))
        .map(|user| user.age)
}
```
