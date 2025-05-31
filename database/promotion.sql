CREATE TABLE Promotions (
    id VARCHAR(255) PRIMARY KEY,
    employee VARCHAR(255) NOT NULL,
    employee_id VARCHAR(255) NOT NULL,
    company VARCHAR(255) NOT NULL,
    promotion_title VARCHAR(255) NOT NULL,
    promotion_date DATE NOT NULL,
    previous_position VARCHAR(255) NOT NULL,
    details TEXT
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);