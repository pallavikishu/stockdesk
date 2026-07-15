package com.stockdesk.service;

import com.stockdesk.dto.EmployeeRequest;
import com.stockdesk.exception.ApiException;
import com.stockdesk.model.Department;
import com.stockdesk.model.Employee;
import com.stockdesk.repository.EmployeeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class EmployeeService {

    private final EmployeeRepository employeeRepository;
    private final DepartmentService departmentService;

    // Any authenticated user (ADMIN, MANAGER, STAFF) can look employees up
    public List<Employee> getAllEmployees() {
        return employeeRepository.findAll();
    }

    public Employee getEmployeeById(Long id) {
        return employeeRepository.findById(id)
                .orElseThrow(() -> new ApiException("Employee not found", HttpStatus.NOT_FOUND));
    }

    public List<Employee> searchEmployees(String query) {
        return employeeRepository.findByFirstNameContainingIgnoreCaseOrLastNameContainingIgnoreCase(query, query);
    }

    public List<Employee> getEmployeesByDepartment(Long departmentId) {
        return employeeRepository.findByDepartmentId(departmentId);
    }

    // Only ADMIN/MANAGER can add, edit, or remove employee records
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public Employee createEmployee(EmployeeRequest request) {
        if (employeeRepository.existsByEmail(request.getEmail())) {
            throw new ApiException("An employee with this email already exists", HttpStatus.CONFLICT);
        }

        Department department = resolveDepartment(request.getDepartmentId());

        Employee employee = Employee.builder()
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .email(request.getEmail())
                .phone(request.getPhone())
                .position(request.getPosition())
                .department(department)
                .hireDate(request.getHireDate())
                .status(request.getStatus() != null ? request.getStatus() : Employee.Status.ACTIVE)
                .build();

        return employeeRepository.save(employee);
    }

    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public Employee updateEmployee(Long id, EmployeeRequest request) {
        Employee employee = getEmployeeById(id);
        Department department = resolveDepartment(request.getDepartmentId());

        employee.setFirstName(request.getFirstName());
        employee.setLastName(request.getLastName());
        employee.setEmail(request.getEmail());
        employee.setPhone(request.getPhone());
        employee.setPosition(request.getPosition());
        employee.setDepartment(department);
        employee.setHireDate(request.getHireDate());
        if (request.getStatus() != null) {
            employee.setStatus(request.getStatus());
        }

        return employeeRepository.save(employee);
    }

    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public void deleteEmployee(Long id) {
        Employee employee = getEmployeeById(id);
        employeeRepository.delete(employee);
    }

    private Department resolveDepartment(Long departmentId) {
        return departmentId != null ? departmentService.getDepartmentById(departmentId) : null;
    }
}
