package com.collabflow.api.repository;

import com.collabflow.api.domain.Brand;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BrandRepository extends JpaRepository<Brand, String> { }
