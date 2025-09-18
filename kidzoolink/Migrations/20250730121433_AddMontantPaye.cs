using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace kidzoolink.Migrations
{
    /// <inheritdoc />
    public partial class AddMontantPaye : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<decimal>(
                name: "montantpaye",
                table: "Invoices",
                type: "decimal(18,2)",
                nullable: false,
                defaultValue: 0m);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "montantpaye",
                table: "Invoices");
        }
    }
}
