package com.mticket.backend.repository;

import com.mticket.backend.model.Theater;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface TheaterRepository extends JpaRepository<Theater, Long> {
    List<Theater> findByState(String state);

    @org.springframework.data.jpa.repository.Query("SELECT DISTINCT t.district FROM Theater t WHERE t.state = :state")
    List<String> findDistinctDistrictsByState(String state);

    @org.springframework.data.jpa.repository.Query("SELECT DISTINCT t.area FROM Theater t WHERE t.district = :district")
    List<String> findDistinctAreasByDistrict(String district);

    List<Theater> findByArea(String area);
}
