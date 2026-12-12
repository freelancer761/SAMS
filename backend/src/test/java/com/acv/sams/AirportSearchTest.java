/*
 * SAMS · Nhóm 8 · Kiểm thử tìm kiếm sân bay F01
 * Xây dựng kịch bản và kiểm thử — Vũ Hải Dương
 * Rà soát kiểm thử — Trần Ngọc Đại Phúc
 */
package com.acv.sams;

import com.acv.sams.f01.repository.SanBayRepository;
import com.acv.sams.f01.service.impl.SanBayServiceImpl;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;

import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AirportSearchTest {
    @Mock SanBayRepository airports;
    @InjectMocks SanBayServiceImpl service;
    private final PageRequest page = PageRequest.of(0, 10);

    @Test
    void nullAndBlankUseQueryWithoutLowerParameter() {
        when(airports.findByArchivedAtIsNull(page)).thenReturn(Page.empty(page));
        service.listAirports(null, page);
        service.listAirports("  ", page);
        verify(airports, times(2)).findByArchivedAtIsNull(page);
        verifyNoMoreInteractions(airports);
    }

    @Test
    void trimsKeywordBeforeSearching() {
        when(airports.searchAirports("HAN", page)).thenReturn(Page.empty(page));
        service.listAirports(" HAN ", page);
        verify(airports).searchAirports("HAN", page);
    }
}
