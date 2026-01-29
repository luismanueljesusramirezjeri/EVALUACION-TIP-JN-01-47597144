package productoLuis.demo.pagination;

import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

@Service
public class PaginacionService {

    private static final int PAGE_SIZE = 10;

    public Pageable crearPageable(Integer page) {
        int pageNumber = (page != null && page >= 0) ? page : 0;
        return PageRequest.of(pageNumber, PAGE_SIZE);
    }
}