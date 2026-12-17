package br.com.bahtech.clientes;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ClienteRepository extends JpaRepository<Cliente, Long> {

    @Query("""
        select c from Cliente c
        where lower(c.nome) like lower(concat('%', :nome, '%'))
          and c.cpf like concat('%', :cpf, '%')
        order by c.ativo desc, c.nome
        """)
    List<Cliente> buscar(@Param("nome") String nome, @Param("cpf") String cpf);

    boolean existsByCpfAndIdNot(String cpf, Long id);
}
